// AI kurs serveri. Tashqi paket kerak emas: Node 22.13+ yetarli.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync, createWriteStream, createReadStream } from "node:fs";
import { rm, stat, rename } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { crc32 } from "node:zlib";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, randomInt, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { act, view, Bad, canUpload, skillOpen } from "./public/engine.js";
import { uz } from "./public/curriculum.js";
import { skillText } from "./public/skills.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "public");
const PORT = +(process.env.PORT || 3000);
const DB = process.env.DB_PATH || join(root, "../data/kurs.db");
if (DB !== ":memory:") mkdirSync(dirname(DB), { recursive: true });
const FILES = resolve(process.env.FILES_DIR || join(root, "../data/files"));
mkdirSync(FILES, { recursive: true });
const MAX = +(process.env.MAX_UPLOAD_MB || 300) * 1048576;
const QUOTA = +(process.env.QUOTA_GB || 5) * 1073741824; // bitta o'quvchiga

const db = new DatabaseSync(DB);
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;
CREATE TABLE IF NOT EXISTS docs(kind TEXT, id TEXT, json TEXT NOT NULL, PRIMARY KEY(kind,id)) WITHOUT ROWID;`);
const q = {
  get: db.prepare("SELECT json FROM docs WHERE kind=? AND id=?"),
  put: db.prepare("INSERT INTO docs VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET json=excluded.json"),
  all: db.prepare("SELECT json FROM docs WHERE kind=?"),
  del: db.prepare("DELETE FROM docs WHERE kind=? AND id=?"),
};
const store = {
  get: (k, id) => { const r = q.get.get(k, id); return r && JSON.parse(r.json); },
  put: (k, id, o) => { q.put.run(k, id, JSON.stringify(o)); },
  del: (k, id) => { q.del.run(k, id); },
  all: k => q.all.all(k).map(r => JSON.parse(r.json)),
};

const sha = s => createHash("sha256").update(s).digest("hex");
const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // chalkashadigan 0, O, 1, I, L yo'q
const code = () => { const c = Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join(""); return c.slice(0, 4) + "-" + c.slice(4); };
const pass = (p, salt = randomBytes(16).toString("hex")) => ({ salt, key: scryptSync(p, salt, 32).toString("hex") });

if (process.env.TEACHER_PASSWORD) {
  if (process.env.TEACHER_PASSWORD.length < 10) { console.error("TEACHER_PASSWORD kamida 10 belgi bo'lsin."); process.exit(1); }
  store.put("config", "teacher", pass(process.env.TEACHER_PASSWORD));
} else if (!store.get("config", "teacher")) {
  const p = code() + "-" + code();
  store.put("config", "teacher", pass(p));
  console.log(`\nO'qituvchi paroli (bir marta ko'rsatiladi, yozib oling): ${p}\n`);
}

const TTL = 60 * 864e5;
const token = req => /(?:^|;\s*)kurs=([a-f0-9]{64})/.exec(req.headers.cookie || "")?.[1];
function userOf(req) {
  const t = token(req), s = t && store.get("session", sha(t));
  if (!s || s.exp < Date.now()) return null;
  if (s.role === "student") { const st = store.get("student", s.id); if (!st || st.archived) return null; }
  return s;
}
const secure = process.env.INSECURE_COOKIE === "1" ? "" : "; Secure";
function open(res, user) {
  const t = randomBytes(32).toString("hex");
  store.put("session", sha(t), { ...user, exp: Date.now() + TTL });
  res.setHeader("Set-Cookie", `kurs=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${TTL / 1000}${secure}`);
}
const closeAll = sid => { for (const r of db.prepare("SELECT id,json FROM docs WHERE kind='session'").all()) if (JSON.parse(r.json).id === sid) q.del.run("session", r.id); };

const fails = new Map();
const ipOf = req => (process.env.TRUST_PROXY === "1" && req.headers["x-forwarded-for"]?.split(",").pop().trim()) || req.socket.remoteAddress;
setInterval(() => {
  fails.clear();
  for (const r of db.prepare("SELECT id,json FROM docs WHERE kind='session'").all()) if (JSON.parse(r.json).exp < Date.now()) q.del.run("session", r.id);
}, 6e5).unref();

function login(req, res, b) {
  const ip = ipOf(req);
  if ((fails.get(ip) || 0) >= 20) throw new Bad(uz("Juda ko'p urinish bo'ldi. 10 daqiqadan keyin qayta kiring."));
  let user = null;
  if (typeof b.password === "string") {
    const c = store.get("config", "teacher");
    if (timingSafeEqual(Buffer.from(pass(b.password.slice(0, 200), c.salt).key), Buffer.from(c.key))) user = { role: "teacher" };
  } else {
    const h = sha(clean(b.code || ""));
    const s = store.all("student").find(x => !x.archived && x.code === h);
    if (s) user = { role: "student", id: s.id };
  }
  if (!user) { fails.set(ip, (fails.get(ip) || 0) + 1); throw new Bad(uz("Kod yoki parol to'g'ri kelmadi. Harflarini tekshirib, qayta yozing.")); }
  open(res, user);
  return user;
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
const json = (res, status, o) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); };
async function body(req) {
  if (!/^application\/json/.test(req.headers["content-type"] || "")) throw new Bad("JSON kerak.");
  let s = 0; const parts = [];
  for await (const c of req) { s += c.length; if (s > 65536) throw new Bad(uz("Matn juda uzun.")); parts.push(c); }
  try { const o = JSON.parse(Buffer.concat(parts)); if (o && typeof o === "object") return o; } catch {}
  throw new Bad(uz("So'rov noto'g'ri."));
}

const KINDS = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm",
  mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", pdf: "application/pdf", txt: "text/plain; charset=utf-8", md: "text/plain; charset=utf-8",
  docx: "application/octet-stream", xlsx: "application/octet-stream", zip: "application/octet-stream" };
async function upload(req, res, u, url) {
  if (req.headers["content-type"] !== "application/octet-stream") throw new Bad(uz("Fayl noto'g'ri yuborildi."));
  canUpload(store, u, +url.searchParams.get("lid"));
  const name = (url.searchParams.get("name") || "").replace(/[\x00-\x1f/\\]/g, "").slice(-120), type = KINDS[extname(name).slice(1).toLowerCase()];
  if (!type) throw new Bad(uz("Bu turdagi faylni yuklab bo'lmaydi. Rasm, MP4, MP3, PDF yoki hujjat yuklang."));
  const used = store.all("file").filter(f => f.sid === u.id).reduce((s, f) => s + f.size, 0);
  if (used >= QUOTA) throw new Bad(uz("Joyingiz tugagan. Ishni havola bilan yuboring yoki o'qituvchiga ayting."));
  const big = () => new Bad(uz(`Fayl juda katta. ${MAX / 1048576} MB gacha yuklang yoki havolasini qo'ying.`));
  if (+req.headers["content-length"] > MAX) throw big();
  const id = randomBytes(12).toString("hex"), tmp = join(FILES, id + ".part");
  let size = 0;
  try {
    await pipeline(req, async function* (src) { for await (const c of src) { size += c.length; if (size > MAX) throw big(); yield c; } }, createWriteStream(tmp));
    if (!size) throw new Bad(uz("Fayl bo'sh."));
    await rename(tmp, join(FILES, id));
  } catch (e) { await rm(tmp, { force: true }); throw e; }
  const f = { id, sid: u.id, lid: +url.searchParams.get("lid"), name, type, size, at: Date.now() };
  store.put("file", id, f);
  json(res, 200, { file: { id, name, type, size } });
}
// Ish topshirilgach, shu darsga yuklanib, ishga kirmagan fayllar o'chiriladi
async function dropUnused(sid, lid) {
  const keep = store.get("progress", `${sid}:${lid}`).sub.files;
  for (const f of store.all("file")) if (f.sid === sid && f.lid === lid && !keep.includes(f.id)) { store.del("file", f.id); await rm(join(FILES, f.id), { force: true }); }
}
async function sendFile(req, res, u, id) {
  const f = store.get("file", id);
  if (!f || (u.role !== "teacher" && f.sid !== u.id)) return json(res, 404, { error: "Topilmadi" });
  const { size } = await stat(join(FILES, f.id));
  const show = /^(image|video|audio)\/|pdf$/.test(f.type);
  const h = { "Content-Type": f.type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=86400",
    "Content-Disposition": `${show ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name).replace(/['()*]/g, c => "%" + c.charCodeAt(0).toString(16))}` };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  let start = 0, end = size - 1, code = 200;
  if (m && (m[1] || m[2])) {
    start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    if (m[1] && m[2]) end = Math.min(end, +m[2]);
    if (start > end) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
    code = 206; h["Content-Range"] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(code, { ...h, "Content-Length": end - start + 1 });
  await pipeline(createReadStream(join(FILES, f.id), { start, end }), res).catch(() => res.destroy()); // tomoshabin videoni yopsa, xato emas
}
// Bitta fayli bor, siqilmagan zip: <skill>/SKILL.md
function zip(path, body) {
  const n = Buffer.from(path), d = Buffer.from(body), crc = crc32(d);
  const head = (sig, extra) => { const b = Buffer.alloc(sig === 0x04034b50 ? 30 : 46); b.writeUInt32LE(sig, 0); let o = 4;
    if (extra) { b.writeUInt16LE(20, o); o += 2; }
    b.writeUInt16LE(20, o); b.writeUInt16LE(0x800, o + 2); b.writeUInt16LE(0x21, o + 8); b.writeUInt32LE(crc, o + 10); b.writeUInt32LE(d.length, o + 14); b.writeUInt32LE(d.length, o + 18); b.writeUInt16LE(n.length, o + 22); return b; };
  const a = Buffer.concat([head(0x04034b50), n, d]), c = Buffer.concat([head(0x02014b50, true), n]), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(1, 8); e.writeUInt16LE(1, 10); e.writeUInt32LE(c.length, 12); e.writeUInt32LE(a.length, 16);
  return Buffer.concat([a, c, e]);
}

export const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", CSP);
  try {
    const url = new URL(req.url, "http://x"), path = decodeURIComponent(url.pathname);
    if (path.startsWith("/api/")) {
      if (path === "/api/state" && req.method === "GET") {
        const u = userOf(req);
        return u ? json(res, 200, view(store, u, Date.now())) : json(res, 401, { error: "login" });
      }
      if (req.method !== "POST") return json(res, 405, { error: "POST" });
      if (path === "/api/upload") {
        const u = userOf(req);
        return u ? await upload(req, res, u, url) : json(res, 401, { error: "login" });
      }
      const b = await body(req);
      if (path === "/api/login") return json(res, 200, view(store, login(req, res, b), Date.now()));
      const u = userOf(req);
      if (!u) return json(res, 401, { error: "login" });
      if (path === "/api/logout") {
        q.del.run("session", sha(token(req)));
        res.setHeader("Set-Cookie", `kurs=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);
        return json(res, 200, {});
      }
      if (path === "/api/act") {
        const r = act(store, u, b.action, b, { now: Date.now(), id: () => randomBytes(8).toString("hex"), code, hash: c => sha(clean(c)) });
        if (r?.reset) closeAll(r.reset); // eski kod bilan ochilgan sessiyalar yopiladi
        if (b.action === "submit") await dropUnused(u.id, b.lid);
        return json(res, 200, { result: r?.code ? { code: r.code, name: r.name } : null, state: view(store, u, Date.now()) });
      }
      return json(res, 404, { error: "Topilmadi" });
    }
    const f = /^\/files\/([a-f0-9]{24})$/.exec(path), z = /^\/skills\/([a-z-]+)\.zip$/.exec(path);
    if (f || z) {
      const u = userOf(req);
      if (!u) return json(res, 401, { error: "login" });
      if (f) return await sendFile(req, res, u, f[1]);
      const s = skillOpen(store, u, z[1]);
      if (!s) return json(res, 404, { error: "Topilmadi" });
      res.writeHead(200, { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${s.id}.zip"` });
      return res.end(zip(`${s.id}/SKILL.md`, skillText(s)));
    }
    const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
    if (!file.startsWith(root + sep)) return json(res, 404, { error: "Topilmadi" });
    let data = await readFile(file);
    if (file.endsWith("index.html")) data = data.toString().replace('name="kurs-mode" content="demo"', 'name="kurs-mode" content="server"');
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (e.code === "ERR_STREAM_PREMATURE_CLOSE" || e.code === "ECONNRESET") return res.destroy();
    if (e instanceof Bad) return json(res, 400, { error: e.message });
    if (e instanceof URIError || ["ENOENT", "EISDIR"].includes(e.code)) return json(res, 404, { error: "Topilmadi" });
    console.error(e);
    json(res, 500, { error: uz("Serverda xato bo'ldi. Birozdan keyin qayta urinib ko'ring.") });
  }
});
server.listen(PORT, () => console.log(`AI kurs: http://localhost:${server.address().port}`));
