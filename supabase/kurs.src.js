// Umumiy baza: Supabase Edge Function. Darslarning ochilish qoidasi shu yerda tekshiriladi (public/engine.js),
// shuning uchun o'quvchi brauzerda nimani o'zgartirmasin, darsni aylanib o'ta olmaydi.
// Yig'ish: npm run bulut -> supabase/functions/kurs/index.js
import postgres from "npm:postgres@3.4.7";
import { randomBytes, randomInt, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { act, view, canUpload, Bad } from "../public/engine.js";
import { uz } from "../public/curriculum.js";

const env = k => Deno.env.get(k) || "";
const API = env("SUPABASE_URL") + "/storage/v1", BUCKET = "ishlar";
const KEY = (() => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default; } catch { return ""; } })() || env("SUPABASE_SERVICE_ROLE_KEY");
const SITES = (env("SITES") || "https://elmuntech.github.io").split(",");
const MAX = 50 * 1048576, QUOTA = 900 * 1048576; // bepul tarif: bitta fayl 50 MB, jami 1 GB
const TTL = 60 * 864e5, DAY = 864e5;

const sql = postgres(env("SUPABASE_DB_URL"), { max: 2, prepare: false, idle_timeout: 20, onnotice: () => {} });
class Stop extends Error { constructor(m, status = 400) { super(uz(m)); this.status = status; } }
const sha = s => createHash("sha256").update(s).digest("hex");
const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const code = () => { const c = Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join(""); return c.slice(0, 4) + "-" + c.slice(4); };
const pass = (p, salt = randomBytes(16).toString("hex")) => ({ salt, key: scryptSync(p, salt, 32).toString("hex") });
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Jadval alohida "kurs" sxemasida: Supabase'ning ochiq API'si uni ko'rmaydi
let ready;
const setup = () => ready ||= (async () => {
  await sql.unsafe(`create schema if not exists kurs;
    create table if not exists kurs.docs(kind text, id text, json jsonb not null, primary key(kind, id));
    alter table kurs.docs enable row level security;
    revoke all on schema kurs from public;`);
  await storage("POST", "/bucket", { id: BUCKET, name: BUCKET, public: false, file_size_limit: MAX }).catch(() => {}); // bor bo'lsa, xato qaytadi
})().catch(e => { ready = null; throw e; });
async function storage(method, path, body) {
  const r = await fetch(API + path, { method, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`storage ${method} ${path.split("/")[1]}: ${r.status}`);
  return r.json();
}

// Hamma yozuv xotiraga olinadi, amal bajariladi, o'zgargani bitta tranzaksiyada yoziladi
const work = f => sql.begin(async t => {
  await t`select pg_advisory_xact_lock(7301)`;
  const m = new Map(), dirty = new Set(), k = (a, b) => a + "\n" + b;
  for (const r of await t`select kind, id, json from kurs.docs`) m.set(k(r.kind, r.id), r.json);
  const store = {
    get: (a, b) => m.get(k(a, b)), put: (a, b, o) => { m.set(k(a, b), o); dirty.add(k(a, b)); }, del: (a, b) => { m.delete(k(a, b)); dirty.add(k(a, b)); },
    all: a => [...m].filter(([x]) => x.startsWith(a + "\n")).map(([, o]) => o), ids: a => [...m.keys()].filter(x => x.startsWith(a + "\n")).map(x => x.slice(a.length + 1)),
  };
  const out = await f(store, t);
  for (const x of dirty) {
    const [a, b] = x.split("\n"), o = m.get(x);
    if (o === undefined) await t`delete from kurs.docs where kind = ${a} and id = ${b}`;
    else await t`insert into kurs.docs values (${a}, ${b}, ${t.json(o)}) on conflict (kind, id) do update set json = excluded.json`;
  }
  return out;
});

function userOf(store, token) {
  const s = /^[a-f0-9]{64}$/.test(token) && store.get("session", sha(token));
  if (!s || s.exp < Date.now()) return null;
  if (s.role === "student") { const st = store.get("student", s.id); if (!st || st.archived) return null; }
  return s;
}
// Parol yoki kodni tanlab topishga urinishni cheklash: bitta manzildan 20 ta, jami 300 ta, 10 daqiqada
function guard(store, ip) {
  const now = Date.now(), get = id => { const f = store.get("fail", id); return f && f.until > now ? f : { n: 0, until: now + 6e5 }; }, a = get(ip), b = get("jami");
  if (a.n >= 20 || b.n >= 300) throw new Stop("Juda ko'p urinish bo'ldi. 10 daqiqadan keyin qayta kiring.");
  return () => { store.put("fail", ip, { ...a, n: a.n + 1 }); store.put("fail", "jami", { ...b, n: b.n + 1 }); };
}
function login(store, b, ip) {
  const bad = guard(store, ip), c = store.get("config", "teacher"), now = Date.now();
  for (const kind of ["session", "fail"]) for (const id of store.ids(kind)) { const o = store.get(kind, id); if ((o.exp || o.until) < now) store.del(kind, id); }
  let user = null;
  if (typeof b.setup === "string") {
    // Birinchi kirish: bir martalik kod bilan o'qituvchi o'z parolini qo'yadi. Ishlatilgan kod qayta o'tmaydi.
    const want = env("SETUP_CODE"), h = sha(clean(b.setup));
    if (want.length >= 8 && same(h, sha(clean(want))) && c?.used !== h) {
      if (typeof b.password !== "string" || b.password.length < 10 || b.password.length > 200) throw new Stop("Parol kamida 10 belgi bo'lsin.");
      store.put("config", "teacher", { ...pass(b.password), used: h });
      for (const id of store.ids("session")) if (store.get("session", id).role === "teacher") store.del("session", id);
      user = { role: "teacher" };
    }
  } else if (typeof b.password === "string") {
    if (c && same(pass(b.password.slice(0, 200), c.salt).key, c.key)) user = { role: "teacher" };
  } else {
    const h = sha(clean(b.code || "")), s = store.all("student").find(x => !x.archived && x.code === h);
    if (s) user = { role: "student", id: s.id };
  }
  if (!user) { bad(); return null; }
  const token = randomBytes(32).toString("hex");
  store.put("session", sha(token), { ...user, exp: now + TTL });
  return { user, token };
}

const KINDS = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm",
  mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", pdf: "application/pdf", txt: "text/plain", md: "text/plain", docx: "application/octet-stream", xlsx: "application/octet-stream", zip: "application/octet-stream" };
const pathOf = f => `${f.sid}/${f.id}`;
function reserve(store, u, b) {
  canUpload(store, u, b.lid);
  const name = String(b.name || "").replace(/[\x00-\x1f/\\]/g, "").slice(-120), type = KINDS[/\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase()], size = Number(b.size);
  if (!type) throw new Stop("Bu turdagi faylni yuklab bo'lmaydi. Rasm, MP4, MP3, PDF yoki hujjat yuklang.");
  if (!(size > 0)) throw new Stop("Fayl bo'sh.");
  if (size > MAX) throw new Stop("Fayl 50 MB dan katta. Uni Google Drive'ga qo'yib, havolasini yozing.");
  const used = store.all("file").reduce((s, f) => s + f.size, 0) + store.all("pend").filter(f => f.at > Date.now() - 2 * 36e5).reduce((s, f) => s + f.size, 0);
  if (used + size > QUOTA) throw new Stop("Umumiy joy tugagan. Ishni havola bilan yuboring va o'qituvchiga ayting.");
  const f = { id: randomBytes(12).toString("hex"), sid: u.id, lid: b.lid, name, type, size, at: Date.now() };
  store.put("pend", f.id, f);
  return f;
}
// Yuklangan fayl chindan borligi va hajmi bazadan tekshiriladi
async function confirm(store, t, u, id) {
  const f = store.get("pend", String(id));
  if (!f || f.sid !== u.id) throw new Stop("Fayl topilmadi. Qaytadan yuklang.");
  const [o] = await t`select metadata->>'size' as size from storage.objects where bucket_id = ${BUCKET} and name = ${pathOf(f)}`;
  if (!o) throw new Stop("Fayl yetib kelmadi. Qaytadan yuklang.");
  const done = { ...f, size: Number(o.size) || f.size };
  store.del("pend", f.id); store.put("file", f.id, done);
  return done;
}
// Topshirilgach ishga kirmagan va yarim qolgan fayllar o'chiriladi
function unused(store, u, lid) {
  const keep = store.get("progress", `${u.id}:${lid}`).sub.files, gone = [];
  for (const k of ["file", "pend"]) for (const f of store.all(k)) if (f.sid === u.id && f.lid === lid && !keep.includes(f.id)) { store.del(k, f.id); gone.push(pathOf(f)); }
  return gone;
}
// Fayl havolalari bir kunlik. Rasm qayta-qayta yuklanmasligi uchun havola bazada saqlanadi.
async function links(ids) {
  if (!ids.length) return {};
  const rows = await sql`select id, json from kurs.docs where kind = 'file' and id in ${sql(ids)}`, old = rows.filter(r => !(r.json.exp > Date.now() + 36e5));
  if (old.length) {
    const s = await storage("POST", `/object/sign/${BUCKET}`, { expiresIn: 86400, paths: old.map(r => pathOf(r.json)) });
    for (const r of old) {
      const x = s.find(y => y.path === pathOf(r.json) && y.signedURL); if (!x) continue;
      Object.assign(r.json, { url: API + x.signedURL, exp: Date.now() + DAY });
      await sql`update kurs.docs set json = json || ${sql.json({ url: r.json.url, exp: r.json.exp })} where kind = 'file' and id = ${r.id}`;
    }
  }
  return Object.fromEntries(rows.map(r => [r.id, r.json.url]));
}
async function withLinks(state) {
  const files = (state.students || [state]).flatMap(s => Object.values(s.progress)).flatMap(p => p.sub?.files || []), url = await links(files.map(f => f.id));
  for (const f of files) f.url = url[f.id];
  return state;
}

async function handle(b, token, ip) {
  if (b.op === "login") {
    const r = await work(s => { const x = login(s, b, ip); return x && { token: x.token, state: view(s, x.user, Date.now()) }; });
    if (!r) throw new Stop(b.setup !== undefined ? "Bir martalik kod to'g'ri kelmadi yoki ishlatilgan." : "Kod yoki parol to'g'ri kelmadi. Harflarini tekshirib, qayta yozing.");
    return { token: r.token, state: await withLinks(r.state) };
  }
  const need = u => { if (!u) throw new Stop("Qayta kiring.", 401); return u; };
  if (b.op === "state") return { state: await withLinks(await work(s => view(s, need(userOf(s, token)), Date.now()))) };
  if (b.op === "logout") { await work(s => { if (userOf(s, token)) s.del("session", sha(token)); }); return {}; }
  if (b.op === "upload") {
    const f = await work(s => reserve(s, need(userOf(s, token)), b));
    const { url } = await storage("POST", `/object/upload/sign/${BUCKET}/${pathOf(f)}`, {});
    return { id: f.id, type: f.type, put: API + url };
  }
  if (b.op === "uploaded") {
    const f = await work((s, t) => confirm(s, t, need(userOf(s, token)), b.id));
    return { file: { id: f.id, name: f.name, type: f.type, size: f.size, url: (await links([f.id]))[f.id] } };
  }
  if (b.op === "act") {
    const r = await work(s => {
      const u = need(userOf(s, token));
      const x = act(s, u, b.action, b, { now: Date.now(), id: () => randomBytes(8).toString("hex"), code, hash: c => sha(clean(c)) });
      if (x?.reset) for (const id of s.ids("session")) if (s.get("session", id).id === x.reset) s.del("session", id);
      const gone = b.action === "submit" ? unused(s, u, b.lid) : [];
      return { gone, result: x?.code ? { code: x.code, name: x.name } : null, state: view(s, u, Date.now()) };
    });
    if (r.gone.length) await storage("DELETE", `/object/${BUCKET}`, { prefixes: r.gone }).catch(e => console.error(e.message));
    return { result: r.result, state: await withLinks(r.state) };
  }
  throw new Stop("Topilmadi", 404);
}

Deno.serve(async req => {
  const o = req.headers.get("origin") || "", h = { "Access-Control-Allow-Origin": SITES.includes(o) ? o : SITES[0], "Access-Control-Allow-Headers": "content-type, x-kurs", "Access-Control-Allow-Methods": "POST", "Access-Control-Max-Age": "86400", Vary: "Origin", "Cache-Control": "no-store" };
  const json = (status, x) => new Response(JSON.stringify(x), { status, headers: { ...h, "Content-Type": "application/json; charset=utf-8" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json(405, { error: "POST" });
  try {
    const raw = await req.text();
    if (raw.length > 65536) throw new Stop("Matn juda uzun.");
    let b; try { b = JSON.parse(raw); } catch {}
    if (!b || typeof b !== "object") throw new Stop("So'rov noto'g'ri.");
    await setup();
    return json(200, await handle(b, req.headers.get("x-kurs") || "", (req.headers.get("x-forwarded-for") || "?").split(",")[0].trim().slice(0, 60)));
  } catch (e) {
    if (e instanceof Stop) return json(e.status, { error: e.message });
    if (e instanceof Bad) return json(400, { error: e.message });
    console.error(e);
    return json(500, { error: uz("Serverda xato bo'ldi. Birozdan keyin qayta urinib ko'ring.") });
  }
});
