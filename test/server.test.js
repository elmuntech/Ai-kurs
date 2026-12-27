import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lesson } from "../public/curriculum.js";
const dir = mkdtempSync(join(tmpdir(), "kurs-"));
Object.assign(process.env, { DB_PATH: ":memory:", FILES_DIR: join(dir, "f"), PORT: "0", TEACHER_PASSWORD: "sinov-paroli-1", INSECURE_COOKIE: "1", MAX_UPLOAD_MB: "1" });
const { server } = await import("../server.js");
if (!server.listening) await new Promise(r => server.once("listening", r));
const base = `http://localhost:${server.address().port}`;
test.after(() => { server.closeAllConnections(); server.close(); rmSync(dir, { recursive: true }); });
const post = async (path, b, cookie = "") => {
  const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", cookie }, body: JSON.stringify(b) });
  return { status: r.status, cookie: r.headers.get("set-cookie")?.split(";")[0], body: await r.json() };
};
const get = (path, cookie = "", h = {}) => fetch(base + path, { headers: { cookie, ...h } });
const up = async (name, data, cookie, lid = 1) => {
  const r = await fetch(`${base}/api/upload?lid=${lid}&name=${encodeURIComponent(name)}`, { method: "POST", headers: { "Content-Type": "application/octet-stream", cookie }, body: data });
  return { status: r.status, body: await r.json() };
};

test("kod olish, kirish, fayl yuklash, baholash", async () => {
  assert.equal((await get("/api/state")).status, 401);
  assert.equal((await post("/api/login", { password: "xato" })).status, 400);
  const t = await post("/api/login", { password: "sinov-paroli-1" });
  const enter = async name => { const code = (await post("/api/act", { action: "addStudent", name }, t.cookie)).body.result.code; return { code, ...(await post("/api/login", { code: code.toLowerCase().replace("-", " ") })) }; };
  const s = await enter("Aziza"), other = await enter("Begona"), sid = s.body.me.id;
  const l = lesson(1);
  for (let i = 1; i <= l.steps.length; i++) await post("/api/act", { action: "step", lid: 1, step: i }, s.cookie);
  await post("/api/act", { action: "quiz", lid: 1, answers: l.quiz.map(q => q[2]) }, s.cookie);

  assert.equal((await up("a.html", "<script>", s.cookie)).status, 400);
  assert.equal((await up("a.mp4", new Uint8Array(1.2e6), s.cookie).catch(() => ({ status: 400 }))).status, 400);
  assert.equal((await up("a.png", "x", s.cookie, 2)).status, 400); // yopiq dars
  assert.equal((await up("a.png", "x", "")).status, 401);
  assert.equal(readdirSync(join(dir, "f")).length, 0); // chala fayl qolmaydi

  const f = (await up("../Mening ishim.mp4", "0123456789", s.cookie)).body.file;
  assert.equal(f.name, "..Mening ishim.mp4");
  assert.equal(await (await get("/files/" + f.id, s.cookie)).text(), "0123456789");
  const part = await get("/files/" + f.id, t.cookie, { Range: "bytes=2-4" });
  assert.equal(part.status, 206); assert.equal(await part.text(), "234");
  assert.equal((await get("/files/" + f.id, other.cookie)).status, 404);
  assert.equal((await get("/files/" + f.id)).status, 401);

  const sub = await post("/api/act", { action: "submit", lid: 1, files: [f.id] }, s.cookie);
  assert.equal(sub.body.state.progress[1].sub.files[0].id, f.id);
  assert.equal((await post("/api/act", { action: "review", sid, lid: 1, ok: true, stars: 3 }, s.cookie)).status, 400);
  assert.equal((await post("/api/act", { action: "review", sid, lid: 1, ok: true, stars: 3 }, t.cookie)).status, 200);
  await post("/api/act", { action: "newCode", sid }, t.cookie);
  assert.equal((await get("/api/state", s.cookie)).status, 401);
  assert.equal((await post("/api/login", { code: s.code })).status, 400);

  assert.equal((await get("/skills/prompt-ustasi.zip", other.cookie)).status, 404); // hali ochilmagan
  const z = await get("/skills/prompt-ustasi.zip", t.cookie);
  writeFileSync(join(dir, "s.zip"), Buffer.from(await z.arrayBuffer()));
  const list = execFileSync("python3", ["-c", "import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(z.namelist(),z.read(z.namelist()[0]).decode()[:26])", join(dir, "s.zip")]).toString();
  assert.match(list, /\['prompt-ustasi\/SKILL\.md'\] ---\nname: prompt-ustasi/);
});
test("papkadan tashqari fayl berilmaydi", async () => {
  assert.equal((await get("/..%2fserver.js")).status, 404);
  assert.match(await (await get("/")).text(), /content="server"/);
});
