// Platforma qoidalari. Server ham, demo ham aynan shu faylni ishlatadi.
// store: { get(kind,id), put(kind,id,obj), all(kind) }
import { LESSONS, MONTHS, lesson, uz } from "./curriculum.js";

export const XP = { steps: 20, quiz: 10, approve: 40, star: 20, projectBonus: 100 };
export const LEVELS = [
  [0, "Tomoshabin"], [300, "Yordamchi"], [1200, "Operator"],
  [2800, "Montajchi"], [5000, "Rejissyor"], [6500, "Prodyuser"],
];
const DAY = 864e5;
// Hafta dushanbadan, Toshkent vaqti (UTC+5) bilan
export const weekOf = t => Math.floor(((t + 5 * 36e5) / DAY - 4) / 7);

export class Bad extends Error {}
const need = (ok, msg) => { if (!ok) throw new Bad(uz(msg)); };
const text = (v, max, msg) => {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  if (msg) need(s, msg);
  return s;
};
const link = v => {
  const s = text(v, 1000);
  if (!s) return "";
  let u; try { u = new URL(s); } catch { need(false, "Havola to'liq bo'lsin: https:// bilan boshlansin."); }
  need(u.protocol === "https:" || u.protocol === "http:", "Havola https:// bilan boshlansin.");
  return u.href;
};

export const sent = p => !!p?.sub;
// Oddiy vazifa topshirilsa, keyingi dars ochiladi: o'quvchi tekshiruvni kutib qolmaydi.
// Oy loyihasi esa darvoza: u qabul qilinib, o'sha oyda qaytarilgan ish qolmasa, keyingi oy ochiladi.
export function lockReason(prog, id) {
  if (id === 1) return "";
  const prev = lesson(id - 1);
  if (!sent(prog[prev.id])) return uz(`Avval ${prev.id}-dars vazifasini topshiring.`);
  if (prev.project) {
    if (prog[prev.id].sub.status !== "ok") return uz(`${prev.month}-oy loyihasi qabul qilinishi kerak.`);
    const back = LESSONS.find(l => l.month === prev.month && prog[l.id]?.sub?.status === "back");
    if (back) return uz(`${back.id}-dars vazifasini tuzatib, qayta yuboring.`);
  }
  return "";
}
export const currentLesson = prog => LESSONS.find(l => !sent(prog[l.id]))?.id ?? LESSONS.length;

export function lessonXp(id, p) {
  if (!p) return 0;
  let x = 0;
  if (p.step >= lesson(id).steps.length) x += XP.steps;
  if (p.quiz) x += p.quiz.score * XP.quiz;
  if (p.sub?.status === "ok") x += XP.approve + p.sub.stars * XP.star + (lesson(id).project ? XP.projectBonus : 0);
  return x;
}
export function stats(prog, now) {
  const items = Object.entries(prog).map(([id, p]) => [+id, p]);
  const xp = items.reduce((s, [id, p]) => s + lessonXp(id, p), 0);
  let lv = 0;
  LEVELS.forEach(([min], i) => { if (xp >= min) lv = i; });
  const perWeek = {};
  for (const [, p] of items) if (p.doneAt) perWeek[weekOf(p.doneAt)] = (perWeek[weekOf(p.doneAt)] || 0) + 1;
  // Ritm: haftada kamida 2 vazifa. Joriy hafta hali tugamagani uchun zanjirni uzmaydi.
  const w = weekOf(now);
  let streak = perWeek[w] >= 2 ? 1 : 0;
  for (let i = w - 1; perWeek[i] >= 2; i--) streak++;
  const done = items.filter(([, p]) => sent(p)).length;
  return { xp, lv, level: LEVELS[lv][1], next: LEVELS[lv + 1] || null, floor: LEVELS[lv][0],
    week: perWeek[w] || 0, streak, done, current: currentLesson(prog) };
}
export function badges(prog, now) {
  const ps = Object.values(prog), s = stats(prog, now);
  const ok = ps.filter(p => p.sub?.status === "ok");
  const full = ps.filter(p => p.quiz && p.quiz.score === p.quiz.total).length;
  const three = ok.filter(p => p.sub.stars === 3).length;
  const fixed = ok.filter(p => p.sub.tries > 1).length;
  const b = (name, how, have, of, month) => ({ name: uz(name), how: uz(how), have: Math.min(have, of), of, got: have >= of, month });
  return [
    b("Birinchi qadam", "Birinchi vazifani topshiring", s.done, 1),
    b("Uch yulduz", "Bitta ishga 3 yulduz oling", three, 1),
    b("Bilimdon", "10 ta testni xatosiz ishlang", full, 10),
    b("Qayta urinish", "Qaytgan ishni tuzatib, qabul qildiring", fixed, 1),
    b("Barqaror ritm", "4 hafta ketma-ket ritmni saqlang", s.streak, 4),
    b("Yulduzlar yomg'iri", "15 ta ishga 3 yulduz oling", three, 15),
    ...MONTHS.map(m => b(m.name, `${m.n}-oy loyihasini topshiring`, prog[m.n * 12]?.sub?.status === "ok" ? 1 : 0, 1, m.n)),
  ];
}

const progOf = (store, sid) => Object.fromEntries(
  store.all("progress").filter(p => p.sid === sid).map(p => [p.lid, p]));

export function view(store, user, now) {
  const meta = Object.fromEntries(store.all("meta").map(m => [m.id, m]));
  const active = store.all("student").filter(s => !s.archived);
  if (user.role === "teacher") {
    return { role: "teacher", meta, now,
      students: active.map(s => ({ id: s.id, name: s.name, group: s.group, at: s.at, progress: progOf(store, s.id) })) };
  }
  const me = store.get("student", user.id);
  const mates = active.filter(s => s.group === me.group && s.id !== me.id).map(s => {
    const st = stats(progOf(store, s.id), now);
    return { name: s.name.split(" ")[0], week: st.week, current: st.current };
  });
  return { role: "student", meta, now, me: { id: me.id, name: me.name, group: me.group }, progress: progOf(store, me.id), mates };
}

// ctx: { now, id(), code(), hash(code) }
export function act(store, user, action, a, ctx) {
  const save = p => store.put("progress", `${p.sid}:${p.lid}`, p);
  const validLesson = v => { need(Number.isInteger(v) && lesson(v), "Bunday dars yo'q."); return lesson(v); };

  if (user.role === "student") {
    const l = validLesson(a.lid);
    const prog = progOf(store, user.id);
    const p = prog[l.id] || { sid: user.id, lid: l.id, step: 0 };
    const why = p.sub ? "" : lockReason(prog, l.id);
    need(!why, why);
    if (action === "step") {
      need(a.step === p.step + 1 && a.step <= l.steps.length, "Qadamlarni ketma-ket bajaring.");
      return save({ ...p, step: a.step });
    }
    if (action === "quiz") {
      need(l.quiz.length && Array.isArray(a.answers) && a.answers.length === l.quiz.length, "Hamma savolga javob bering.");
      need(p.step >= l.steps.length, "Avval amaliyotni tugating.");
      const score = l.quiz.filter((q, i) => q[2] === a.answers[i]).length;
      // XP faqat birinchi urinishdan beriladi, keyingilari mashq uchun
      return save({ ...p, quiz: p.quiz || { score, total: l.quiz.length } });
    }
    if (action === "submit") {
      need(p.step >= l.steps.length, "Avval amaliyotni tugating.");
      need(!l.quiz.length || p.quiz, "Avval testni ishlang.");
      need(p.sub?.status !== "ok", "Bu ish allaqachon qabul qilingan.");
      const t = text(a.text, 8000), h = link(a.link);
      need(t.length >= 10 || h, "Javobingizni yozing yoki ish havolasini qo'ying.");
      return save({ ...p, doneAt: p.doneAt || ctx.now,
        sub: { text: t, link: h, at: ctx.now, status: "wait", stars: 0, comment: p.sub?.comment || "", tries: (p.sub?.tries || 0) + 1 } });
    }
  }

  if (user.role === "teacher") {
    const student = () => { const s = store.get("student", String(a.sid)); need(s && !s.archived, "O'quvchi topilmadi."); return s; };
    if (action === "addStudent") {
      const code = ctx.code();
      const s = { id: ctx.id(), name: text(a.name, 80, "O'quvchi ismini yozing."), group: text(a.group, 40) || uz("1-guruh"), code: ctx.hash(code), at: ctx.now };
      store.put("student", s.id, s);
      return { code, name: s.name };
    }
    if (action === "newCode") {
      const s = student(), code = ctx.code();
      store.put("student", s.id, { ...s, code: ctx.hash(code) });
      return { code, name: s.name, reset: s.id };
    }
    if (action === "archive") { const s = student(); store.put("student", s.id, { ...s, archived: true }); return { reset: s.id }; }
    if (action === "review") {
      const l = validLesson(a.lid), s = student(), p = store.get("progress", `${s.id}:${l.id}`);
      need(p?.sub?.status === "wait", "Bu ish allaqachon tekshirilgan.");
      const comment = text(a.comment, 2000, a.ok ? "" : "Nimani tuzatish kerakligini yozing.");
      const stars = a.ok ? a.stars : 0;
      need(!a.ok || [1, 2, 3].includes(stars), "1 dan 3 gacha yulduz tanlang.");
      return save({ ...p, sub: { ...p.sub, status: a.ok ? "ok" : "back", stars, comment, reviewedAt: ctx.now } });
    }
    if (action === "meta") {
      const l = validLesson(a.lid);
      return store.put("meta", String(l.id), { id: l.id, video: link(a.video), note: text(a.note, 2000) });
    }
  }
  need(false, "Bunday amal yo'q.");
}
