// Platforma qoidalari. Server ham, demo ham aynan shu faylni ishlatadi.
// store: { get(kind,id), put(kind,id,obj), del(kind,id), all(kind) }
import { LESSONS, STAGES, lesson, uz } from "./curriculum.js";
import { TOOLS } from "./tools.js";
import { SKILLS } from "./skills.js";

export const XP = { steps: 20, quiz: 10, approve: 40, star: 10, boss: 100 };
export const LEVELS = [
  [0, "Boshlovchi"], [300, "Prompt shogirdi"], [900, "Prompt ustasi"],
  [1700, "Kadr ustasi"], [2600, "AI rejissyor"], [3500, "AI prodyuser"],
];
export const FREEZES = 2;
export const MAX_FILES = 6;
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
export const passed = p => p?.sub?.status === "ok";
// 1) Ish yuklanmasa, keyingi dars ochilmaydi.
// 2) Boss vazifa qabul qilinmasa yoki bosqichda qaytarilgan ish qolsa, keyingi bosqich ochilmaydi.
export function lockReason(prog, id) {
  if (id === 1) return "";
  const prev = lesson(id - 1);
  if (!sent(prog[prev.id])) return uz(`Avval ${prev.id}-dars ishini yuklang.`);
  if (prev.boss) {
    if (!passed(prog[prev.id])) return uz(`${prev.stage}-bosqichning boss vazifasi qabul qilinishi kerak.`);
    const back = STAGES[prev.stage - 1].lessons.find(l => prog[l.id]?.sub?.status === "back");
    if (back) return uz(`${back.id}-dars ishini tuzatib, qayta yuklang.`);
  }
  return "";
}
export const isOpen = (prog, id) => sent(prog[id]) || !lockReason(prog, id);
export const currentLesson = prog => LESSONS.find(l => !sent(prog[l.id]))?.id ?? LESSONS.length;
export const stageDone = (prog, n) => passed(prog[n * 3]);

export function lessonXp(id, p) {
  if (!p) return 0;
  let x = 0;
  if (p.step >= lesson(id).steps.length) x += XP.steps;
  if (p.quiz) x += p.quiz.score * XP.quiz;
  if (passed(p)) x += XP.approve + p.sub.stars * XP.star + (lesson(id).boss ? XP.boss : 0);
  return x;
}
export function stats(prog, now) {
  const items = Object.entries(prog).map(([id, p]) => [+id, p]);
  const xp = items.reduce((s, [id, p]) => s + lessonXp(id, p), 0);
  let lv = 0;
  LEVELS.forEach(([min], i) => { if (xp >= min) lv = i; });
  const per = {};
  for (const [, p] of items) if (p.doneAt) per[weekOf(p.doneAt)] = (per[weekOf(p.doneAt)] || 0) + 1;
  // Ritm: haftada kamida bitta yuklangan ish. O'tkazilgan 2 haftani "muzlatish" qoplaydi.
  // Joriy hafta hali tugamagani uchun zanjirni uzmaydi.
  const w = weekOf(now), weeks = Object.keys(per).map(Number), first = Math.min(...weeks);
  let streak = per[w] ? 1 : 0, freezes = FREEZES, pending = 0;
  for (let i = w - 1; i >= first; i--) {
    if (per[i]) { freezes -= pending; pending = 0; streak++; }
    else if (++pending > freezes) break;
  }
  return { xp, lv, level: uz(LEVELS[lv][1]), next: LEVELS[lv + 1] || null, floor: LEVELS[lv][0],
    week: per[w] || 0, streak, freezes, done: items.filter(([, p]) => sent(p)).length, current: currentLesson(prog),
    stages: STAGES.filter(s => stageDone(prog, s.n)).length };
}
export function badges(prog, now) {
  const ps = Object.values(prog), s = stats(prog, now), ok = ps.filter(passed);
  const full = ps.filter(p => p.quiz && p.quiz.score === p.quiz.total).length;
  const three = ok.filter(p => p.sub.stars === 3).length;
  const b = (name, how, have, of, stage) => ({ name: uz(name), how: uz(how), have: Math.min(have, of), of, got: have >= of, stage });
  return [
    b("Birinchi qadam", "Birinchi ishingizni yuklang", s.done, 1),
    b("Uch yulduz", "Bitta ishga 3 yulduz oling", three, 1),
    b("Bilimdon", "10 ta testni xatosiz ishlang", full, 10),
    b("Qayta urinish", "Qaytgan ishni tuzatib, qabul qildiring", ok.filter(p => p.sub.tries > 1).length, 1),
    b("Barqaror ritm", "4 hafta ketma-ket ish yuklang", s.streak, 4),
    b("Yulduzlar yomg'iri", "10 ta ishga 3 yulduz oling", three, 10),
    ...STAGES.map(m => b(m.name, `${m.n}-bosqich bossini yenging`, stageDone(prog, m.n) ? 1 : 0, 1, m.n)),
  ];
}

const progOf = (store, sid) => Object.fromEntries(store.all("progress").filter(p => p.sid === sid).map(p => [p.lid, p]));
const toolsOf = (store, sid) => Object.fromEntries(store.all("tool").filter(t => t.sid === sid).map(t => [t.tool, t]));
const pub = f => ({ id: f.id, name: f.name, type: f.type, size: f.size });
const person = (store, s) => {
  const progress = Object.fromEntries(Object.entries(progOf(store, s.id)).map(([id, p]) => [id, // asl yozuv o'zgarmasin, nusxa qaytadi
    p.sub ? { ...p, sub: { ...p.sub, files: p.sub.files.map(f => store.get("file", f)).filter(Boolean).map(pub) } } : p]));
  return { id: s.id, name: s.name, goal: s.goal || 0, at: s.at, progress, tools: toolsOf(store, s.id) };
};

export function view(store, user, now) {
  const meta = Object.fromEntries(store.all("meta").map(m => [m.id, m]));
  if (user.role === "teacher") return { role: "teacher", meta, now, students: store.all("student").filter(s => !s.archived).map(s => person(store, s)) };
  const { progress, tools, ...me } = person(store, store.get("student", user.id));
  return { role: "student", meta, now, me, progress, tools };
}
export const skillOpen = (store, user, id) => {
  const s = SKILLS.find(x => x.id === id);
  return s && (user.role === "teacher" || isOpen(progOf(store, user.id), s.from)) ? s : null;
};
export const canUpload = (store, user, lid) => {
  need(user.role === "student" && lesson(lid), "Bunday dars yo'q.");
  const prog = progOf(store, user.id);
  need(isOpen(prog, lid) && !passed(prog[lid]), "Bu darsga hozir fayl yuklab bo'lmaydi.");
};

// ctx: { now, id(), code(), hash(code) }
export function act(store, user, action, a, ctx) {
  const save = p => store.put("progress", `${p.sid}:${p.lid}`, p);
  const validLesson = v => { need(Number.isInteger(v) && lesson(v), "Bunday dars yo'q."); return lesson(v); };

  if (user.role === "student") {
    if (action === "goal") {
      need([2, 3, 4].includes(a.n), "Haftalik maqsadni tanlang.");
      return store.put("student", user.id, { ...store.get("student", user.id), goal: a.n });
    }
    const prog = progOf(store, user.id);
    if (action === "tool") {
      const t = TOOLS.find(x => x.id === a.tool), key = user.id + ":" + a.tool;
      need(t, "Bunday vosita yo'q.");
      if (!a.on) return store.del("tool", key);
      need(isOpen(prog, t.from), `Hali olmang: bu ${t.from}-darsda kerak bo'ladi.`);
      const price = Number(a.price);
      need(Number.isFinite(price) && price >= 0 && price < 10000, "To'lagan narxingizni dollarda yozing.");
      return store.put("tool", key, { sid: user.id, tool: t.id, price: Math.round(price * 100) / 100, at: ctx.now });
    }
    const l = validLesson(a.lid);
    const p = prog[l.id] || { sid: user.id, lid: l.id, step: 0 };
    need(isOpen(prog, l.id), lockReason(prog, l.id));
    if (action === "step") {
      need(a.step === p.step + 1 && a.step <= l.steps.length, "Qadamlarni ketma-ket bajaring.");
      return save({ ...p, step: a.step });
    }
    if (action === "quiz") {
      need(Array.isArray(a.answers) && a.answers.length === l.quiz.length, "Hamma savolga javob bering.");
      need(p.step >= l.steps.length, "Avval amaliyotni tugating.");
      const score = l.quiz.filter((q, i) => q[2] === a.answers[i]).length;
      // XP faqat birinchi urinishdan beriladi, keyingilari mashq uchun
      return save({ ...p, quiz: p.quiz || { score, total: l.quiz.length } });
    }
    if (action === "submit") {
      need(p.step >= l.steps.length, "Avval amaliyotni tugating.");
      need(p.quiz, "Avval testni ishlang.");
      need(!passed(p), "Bu ish allaqachon qabul qilingan.");
      const files = Array.isArray(a.files) ? [...new Set(a.files.map(String))] : [], h = link(a.link);
      need(files.length <= MAX_FILES, `Ko'pi bilan ${MAX_FILES} ta fayl yuklang.`);
      need(files.every(id => store.get("file", id)?.sid === user.id), "Fayl topilmadi. Qaytadan yuklang.");
      need(files.length || h, "Ishingizni yuklang yoki havolasini qo'ying. Ishsiz keyingi dars ochilmaydi.");
      return save({ ...p, doneAt: p.doneAt || ctx.now,
        sub: { files, text: text(a.text, 8000), link: h, at: ctx.now, status: "wait", stars: 0, comment: p.sub?.comment || "", tries: (p.sub?.tries || 0) + 1 } });
    }
  }

  if (user.role === "teacher") {
    const student = () => { const s = store.get("student", String(a.sid)); need(s && !s.archived, "O'quvchi topilmadi."); return s; };
    if (action === "addStudent") {
      const code = ctx.code();
      const s = { id: ctx.id(), name: text(a.name, 80, "O'quvchi ismini yozing."), code: ctx.hash(code), at: ctx.now };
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
