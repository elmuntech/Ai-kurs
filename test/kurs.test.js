import test from "node:test";
import assert from "node:assert/strict";
import { act, view, lockReason, stats, weekOf, badges, skillOpen } from "../public/engine.js";
import { LESSONS, STAGES, lesson } from "../public/curriculum.js";
import { SKILLS, skillText } from "../public/skills.js";

const mem = () => { const m = new Map(); return {
  get: (k, i) => m.get(k + "/" + i), put: (k, i, o) => { m.set(k + "/" + i, structuredClone(o)); }, del: (k, i) => { m.delete(k + "/" + i); },
  all: k => [...m].filter(([x]) => x.startsWith(k + "/")).map(([, v]) => structuredClone(v)) }; };
const T = { role: "teacher" }, WEEK = 7 * 864e5;
let n = 0, now = Date.UTC(2026, 11, 28, 6);
const ctx = (t = now) => ({ now: t, id: () => "s" + ++n, code: () => "ABCD-EFGH", hash: c => c });
function setup() {
  const s = mem(); act(s, T, "addStudent", { name: "Test O'quvchi" }, ctx());
  const id = s.all("student")[0].id;
  return { s, id, U: { role: "student", id }, prog: () => view(s, { role: "student", id }, now).progress };
}
const learn = (s, U, lid, t) => {
  const l = lesson(lid);
  for (let i = 1; i <= l.steps.length; i++) act(s, U, "step", { lid, step: i }, ctx(t));
  act(s, U, "quiz", { lid, answers: l.quiz.map(q => q[2]) }, ctx(t));
};
const finish = (s, U, lid, t) => { learn(s, U, lid, t); act(s, U, "submit", { lid, link: "https://example.com/ish" }, ctx(t)); };

test("30 darsni tartib bilan tugatsa bo'ladi", () => {
  const { s, id, U, prog } = setup();
  for (const l of LESSONS) { finish(s, U, l.id); act(s, T, "review", { sid: id, lid: l.id, ok: true, stars: 1 }, ctx()); }
  const st = stats(prog(), now);
  assert.equal(st.done, 30); assert.equal(st.stages, 10);
  assert.equal(st.level, "AI prodyuser"); // eng past baho bilan ham oxirgi darajaga yetadi
});
test("ish yuklanmasa, keyingi dars ochilmaydi", () => {
  const { s, U, prog } = setup();
  assert.throws(() => act(s, U, "step", { lid: 2, step: 1 }, ctx()));
  assert.throws(() => act(s, U, "step", { lid: 1, step: 3 }, ctx()));
  assert.throws(() => act(s, U, "submit", { lid: 1, link: "https://example.com" }, ctx()), /amaliyot/);
  learn(s, U, 1);
  assert.throws(() => act(s, U, "submit", { lid: 1, text: "Hammasini qildim, ishoning" }, ctx()), /yuklang/);
  assert.ok(lockReason(prog(), 2));
  s.put("file", "begona", { id: "begona", sid: "boshqa" });
  assert.throws(() => act(s, U, "submit", { lid: 1, files: ["begona"] }, ctx()), /topilmadi/);
  s.put("file", "f1", { id: "f1", sid: U.id, name: "a.png", type: "image/png", size: 5 });
  act(s, U, "submit", { lid: 1, files: ["f1"] }, ctx());
  assert.equal(lockReason(prog(), 2), "");
  assert.equal(prog()[1].sub.files[0].name, "a.png");
  const live = { ...s, get: (k, i) => s.all(k).find(x => x.id === i), all: k => (cache[k] ||= s.all(k)) }, cache = {};
  view(live, T, now); assert.equal(view(live, T, now).students[0].progress[1].sub.files.length, 1); // ikkinchi ko'rishda ham fayl joyida
});
test("boss qabul qilinmaguncha keyingi bosqich yopiq", () => {
  const { s, id, U, prog } = setup();
  for (let i = 1; i <= 3; i++) finish(s, U, i);
  assert.match(lockReason(prog(), 4), /boss/);
  act(s, T, "review", { sid: id, lid: 2, ok: false, comment: "Qayta yozing" }, ctx());
  act(s, T, "review", { sid: id, lid: 3, ok: true, stars: 3 }, ctx());
  assert.match(lockReason(prog(), 4), /2-dars/);
  act(s, U, "submit", { lid: 2, link: "https://example.com/2" }, ctx());
  assert.equal(lockReason(prog(), 4), "");
  act(s, T, "review", { sid: id, lid: 2, ok: true, stars: 2 }, ctx());
  assert.ok(badges(prog(), now).find(b => b.name === "Qayta urinish").got);
});
test("ritm: 2 hafta muzlatiladi, uchinchisi uzadi", () => {
  const p = (...w) => Object.fromEntries(w.map((x, i) => [i + 1, { step: 0, doneAt: now - x * WEEK }]));
  assert.deepEqual([stats(p(0, 1, 2), now).streak, stats(p(0, 1, 2), now).freezes], [3, 2]);
  assert.deepEqual([stats(p(0, 2, 4), now).streak, stats(p(0, 2, 4), now).freezes], [3, 0]);
  assert.equal(stats(p(0, 4), now).streak, 1);
  assert.equal(stats(p(1, 2), now).streak, 2); // joriy hafta zanjirni uzmaydi
  assert.deepEqual([stats({}, now).streak, stats({}, now).freezes], [0, 2]);
});
test("test XP faqat birinchi urinishdan", () => {
  const { s, U, prog } = setup(), l = lesson(1);
  for (let i = 1; i <= l.steps.length; i++) act(s, U, "step", { lid: 1, step: i }, ctx());
  act(s, U, "quiz", { lid: 1, answers: l.quiz.map(q => (q[2] + 1) % 3) }, ctx());
  act(s, U, "quiz", { lid: 1, answers: l.quiz.map(q => q[2]) }, ctx());
  assert.equal(prog()[1].quiz.score, 0);
});
test("obuna va skill vaqtidan oldin berilmaydi", () => {
  const { s, id, U } = setup();
  assert.throws(() => act(s, U, "tool", { tool: "claude", on: true, price: 20 }, ctx()), /Hali olmang/);
  assert.equal(skillOpen(s, U, "prompt-ustasi"), null);
  for (let i = 1; i <= 12; i++) { finish(s, U, i); act(s, T, "review", { sid: id, lid: i, ok: true, stars: 2 }, ctx()); }
  act(s, U, "tool", { tool: "claude", on: true, price: "20" }, ctx());
  assert.equal(view(s, T, now).students[0].tools.claude.price, 20);
  assert.ok(skillOpen(s, U, "prompt-ustasi"));
});
test("ruxsatlar va xavfli havola", () => {
  const { s, id, U } = setup();
  assert.throws(() => act(s, U, "review", { sid: id, lid: 1, ok: true, stars: 3 }, ctx()));
  assert.throws(() => act(s, T, "meta", { lid: 1, video: "javascript:alert(1)" }, ctx()));
  assert.ok(!JSON.stringify(view(s, T, now)).includes("ABCD-EFGH"));
});
test("skill fayllari Claude talabiga mos", () => {
  for (const x of SKILLS) {
    assert.match(x.id, /^[a-z-]{1,64}$/);
    assert.match(skillText(x), /^---\nname: [a-z-]+\ndescription: "[^"\n]{20,1000}"\n---\n/);
  }
  assert.ok(STAGES.every(s => s.lessons.length === 3));
});
test("har darsning to'liq matni bor", () => {
  for (const l of LESSONS) {
    assert.ok(l.min && l.result && l.need, l.id + "-dars");
    assert.equal(l.how.length, l.steps.length, `${l.id}-dars: har qadamga izoh kerak`);
    assert.equal(l.teach.length, 3); assert.ok(l.teach.every(x => x.length === 3 && x.every(Boolean)));
    assert.ok(l.err.length >= 2 && l.tutor.length === 3, l.id + "-dars");
    assert.ok(!/[\u0400-\u04FF]/.test(JSON.stringify(l)), `${l.id}-darsda kirill harfi bor`);
  }
});
test("hafta dushanbadan, Toshkent vaqti bilan", () => {
  assert.equal(weekOf(Date.UTC(2026, 11, 27, 19, 0)) - weekOf(Date.UTC(2026, 11, 27, 18, 59)), 1);
});
