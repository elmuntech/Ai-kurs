// AI kurs serveri. Tashqi paket kerak emas: Node 22.13+ yetarli.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, randomInt, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { act, view, Bad } from "./public/engine.js";
import { uz } from "./public/curriculum.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "public");
const PORT = +(process.env.PORT || 3000);
const DB = process.env.DB_PATH || join(root, "../data/kurs.db");
if (DB !== ":memory:") mkdirSync(dirname(DB), { recursive: true });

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
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
const json = (res, status, o) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); };
async function body(req) {
  if (!/^application\/json/.test(req.headers["content-type"] || "")) throw new Bad("JSON kerak.");
  let s = 0; const parts = [];
  for await (const c of req) { s += c.length; if (s > 65536) throw new Bad(uz("Matn juda uzun.")); parts.push(c); }
  try { const o = JSON.parse(Buffer.concat(parts)); if (o && typeof o === "object") return o; } catch {}
  throw new Bad(uz("So'rov noto'g'ri."));
}

export const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", CSP);
  try {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.startsWith("/api/")) {
      if (path === "/api/state" && req.method === "GET") {
        const u = userOf(req);
        return u ? json(res, 200, view(store, u, Date.now())) : json(res, 401, { error: "login" });
      }
      if (req.method !== "POST") return json(res, 405, { error: "POST" });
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
        return json(res, 200, { result: r?.code ? { code: r.code, name: r.name } : null, state: view(store, u, Date.now()) });
      }
      return json(res, 404, { error: "Topilmadi" });
    }
    const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
    if (!file.startsWith(root + sep)) return json(res, 404, { error: "Topilmadi" });
    let data = await readFile(file);
    if (file.endsWith("index.html")) data = data.toString().replace('name="kurs-mode" content="demo"', 'name="kurs-mode" content="server"');
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  } catch (e) {
    if (e instanceof Bad) return json(res, 400, { error: e.message });
    if (e instanceof URIError || ["ENOENT", "EISDIR"].includes(e.code)) return json(res, 404, { error: "Topilmadi" });
    console.error(e);
    json(res, 500, { error: uz("Serverda xato bo'ldi. Birozdan keyin qayta urinib ko'ring.") });
  }
});
server.listen(PORT, () => console.log(`AI kurs: http://localhost:${server.address().port}`));
