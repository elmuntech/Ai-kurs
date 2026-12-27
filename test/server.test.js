import test from "node:test";
import assert from "node:assert/strict";
process.env.DB_PATH = ":memory:"; process.env.PORT = "0"; process.env.TEACHER_PASSWORD = "sinov-paroli-1"; process.env.INSECURE_COOKIE = "1";
const { server } = await import("../server.js");
if (!server.listening) await new Promise(r => server.once("listening", r));
const base = `http://localhost:${server.address().port}`;
test.after(() => { server.closeAllConnections(); server.close(); });
const post = async (path, b, cookie = "") => {
  const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", cookie }, body: JSON.stringify(b) });
  return { status: r.status, cookie: r.headers.get("set-cookie")?.split(";")[0], body: await r.json() };
};

test("o'qituvchi kod beradi, o'quvchi kiradi va topshiradi, o'qituvchi tekshiradi", async () => {
  assert.equal((await fetch(base + "/api/state")).status, 401);
  assert.equal((await post("/api/login", { password: "xato" })).status, 400);
  const t = await post("/api/login", { password: "sinov-paroli-1" });
  const add = await post("/api/act", { action: "addStudent", name: "Aziza" }, t.cookie);
  const code = add.body.result.code, sid = add.body.state.students[0].id;
  const s = await post("/api/login", { code: code.toLowerCase().replace("-", " ") });
  assert.equal(s.body.me.name, "Aziza");
  for (let i = 1; i <= 4; i++) await post("/api/act", { action: "step", lid: 1, step: i }, s.cookie);
  await post("/api/act", { action: "quiz", lid: 1, answers: [1, 2, 0] }, s.cookie);
  const sub = await post("/api/act", { action: "submit", lid: 1, link: "https://drive.google.com/x" }, s.cookie);
  assert.equal(sub.body.state.progress[1].sub.status, "wait");
  assert.equal((await post("/api/act", { action: "review", sid, lid: 1, ok: true, stars: 3 }, s.cookie)).status, 400);
  assert.equal((await post("/api/act", { action: "review", sid, lid: 1, ok: true, stars: 3 }, t.cookie)).status, 200);
  await post("/api/act", { action: "newCode", sid }, t.cookie);
  assert.equal((await fetch(base + "/api/state", { headers: { cookie: s.cookie } })).status, 401);
  assert.equal((await post("/api/login", { code })).status, 400);
});
test("papkadan tashqari fayl berilmaydi", async () => {
  assert.equal((await fetch(base + "/..%2fserver.js")).status, 404);
  assert.match(await (await fetch(base + "/")).text(), /content="server"/);
});
