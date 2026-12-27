import test from "node:test";
import assert from "node:assert/strict";
import { act, view, lockReason, stats, weekOf, badges } from "../public/engine.js";
import { LESSONS, lesson } from "../public/curriculum.js";

const mem = () => { const m = new Map(); return {
  get: (k, i) => m.get(k + "/" + i), put: (k, i, o) => { m.set(k + "/" + i, structuredClone(o)); },
  all: k => [...m].filter(([x]) => x.startsWith(k + "/")).map(([, v]) => v) }; };
const T = { role: "teacher" };
let n = 0, now = Date.UTC(2026, 11, 28, 6);
const ctx = () => ({ now, id: () => "s" + ++n, code: () => "ABCD-EFGH", hash: c => c });
function setup() {
  const s = mem(); act(s, T, "addStudent", { name: "Test O'quvchi" }, ctx());
  const id = s.all("student")[0].id;
  return { s, id, U: { role: "student", id }, prog: () => view(s, { role: "student", id }, now).progress };
}
function finish(s, U, lid) {
  const l = lesson(lid);
  for (let i = 1; i <= l.steps.length; i++) act(s, U, "step", { lid, step: i }, ctx());
  if (l.quiz.length) act(s, U, "quiz", { lid, answers: l.quiz.map(q => q[2]) }, ctx());
  act(s, U, "submit", { lid, text: "Mana mening ishim, tayyor" }, ctx());
}

test("72 darsni tartib bilan tugatsa bo'ladi", () => {
  const { s, id, U, prog } = setup();
  for (const l of LESSONS) { finish(s, U, l.id); act(s, T, "review", { sid: id, lid: l.id, ok: true, stars: 1 }, ctx()); }
  const st = stats(prog(), now);
  assert.equal(st.done, 72);
  assert.equal(st.level, "Prodyuser"); // eng past baho bilan ham oxirgi darajaga yetadi
});
test("darsni sakrab o'tib bo'lmaydi", () => {
  const { s, U } = setup();
  assert.throws(() => act(s, U, "step", { lid: 2, step: 1 }, ctx()));
  assert.throws(() => act(s, U, "step", { lid: 1, step: 3 }, ctx()));
  assert.throws(() => act(s, U, "submit", { lid: 1, text: "sakrab o'tmoqchiman" }, ctx()));
});
test("oy loyihasi qabul qilinmaguncha keyingi oy yopiq", () => {
  const { s, id, U, prog } = setup();
  for (let i = 1; i <= 12; i++) finish(s, U, i);
  assert.ok(lockReason(prog(), 13));
  act(s, T, "review", { sid: id, lid: 5, ok: false, comment: "Qayta yozing" }, ctx());
  act(s, T, "review", { sid: id, lid: 12, ok: true, stars: 3 }, ctx());
  assert.match(lockReason(prog(), 13), /5-dars/);
  act(s, U, "submit", { lid: 5, text: "Tuzatilgan variant mana" }, ctx());
  assert.equal(lockReason(prog(), 13), "");
  act(s, T, "review", { sid: id, lid: 5, ok: true, stars: 2 }, ctx());
  assert.ok(badges(prog(), now).find(b => b.name === "Qayta urinish").got);
});
test("test XP faqat birinchi urinishdan", () => {
  const { s, U, prog } = setup();
  for (let i = 1; i <= 4; i++) act(s, U, "step", { lid: 1, step: i }, ctx());
  act(s, U, "quiz", { lid: 1, answers: [0, 0, 1] }, ctx());
  act(s, U, "quiz", { lid: 1, answers: lesson(1).quiz.map(q => q[2]) }, ctx());
  assert.equal(prog()[1].quiz.score, 0);
});
test("ruxsatlar va xavfli havola", () => {
  const { s, id, U } = setup();
  assert.throws(() => act(s, U, "review", { sid: id, lid: 1, ok: true, stars: 3 }, ctx()));
  assert.throws(() => act(s, T, "meta", { lid: 1, video: "javascript:alert(1)" }, ctx()));
  assert.ok(!JSON.stringify(view(s, T, now)).includes("ABCD-EFGH"));
});
test("hafta dushanbadan, Toshkent vaqti bilan", () => {
  const sun = Date.UTC(2026, 11, 27, 18, 59), mon = Date.UTC(2026, 11, 27, 19, 0);
  assert.equal(weekOf(mon) - weekOf(sun), 1);
});
