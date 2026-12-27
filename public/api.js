// Bitta interfeys, ikki xil manba: haqiqiy server yoki brauzerdagi demo.
import { act, view, XP } from "./engine.js";
import { LESSONS, uz } from "./curriculum.js";

export const DEMO = document.querySelector("meta[name=kurs-mode]").content === "demo";

async function call(path, body) {
  let r;
  try {
    r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  } catch { throw new Error(uz("Internet bilan aloqa yo'q. Yozganingiz saqlanib turibdi, ulanib qayta bosing.")); }
  const o = await r.json().catch(() => ({ error: uz("Server javob bermadi.") }));
  if (r.status === 401) return null;
  if (!r.ok) throw new Error(o.error);
  return o;
}
const remote = {
  state: () => call("/api/state"), login: b => call("/api/login", b), logout: () => call("/api/logout", {}),
  act: (action, a) => call("/api/act", { action, ...a }),
};

// ---- demo ----
const KEY = "ai-kurs-demo-1";
let mem = {};
const seedRand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function seed(now) {
  const m = {}, put = (k, i, o) => { m[k + "/" + i] = o; }, DAY = 864e5;
  const ps = [["dilnoza", "Dilnoza Karimova", 27], ["jasur", "Jasur Aliyev", 28], ["malika", "Malika Yusupova", 25], ["bekzod", "Bekzod Tursunov", 21], ["yangi", "Sardor Rahimov", 1]];
  ps.forEach(([id, name, cur], pi) => {
    put("student", id, { id, name, group: uz(id === "yangi" ? "2-guruh" : "1-guruh"), at: now - (id === "yangi" ? 0 : 64) * DAY });
    const rnd = seedRand(77 + pi * 31);
    for (let l = 1; l < cur; l++) {
      const L = LESSONS[l - 1], gap = id === "bekzod" ? 16 : 0;
      const at = now - Math.round(((cur - l) * 2.33 + gap - 2) * DAY) - 36e5;
      const stars = L.project ? 3 : 1 + Math.floor(rnd() * 2.6), wait = l >= cur - 1 - (pi % 2) && !L.project;
      const back = id === "dilnoza" && l === 25;
      put("progress", id + ":" + l, { sid: id, lid: l, step: L.steps.length, doneAt: at,
        ...(L.quiz.length ? { quiz: { score: Math.max(1, L.quiz.length - (rnd() > .8 ? 1 : 0)), total: L.quiz.length } } : {}),
        sub: { text: uz(`${L.title}: vazifani mezonlar bo'yicha bajardim. Eng qiyini birinchi urinish bo'ldi, ikkinchi marta ancha oson chiqdi.`), link: "https://example.com/ish-" + l, at,
          status: back ? "back" : wait ? "wait" : "ok", stars: back || wait ? 0 : stars, tries: 1,
          comment: back ? uz("Umumiy va yirik plan zo'r chiqibdi. O'rta planda fonda ortiqcha narsa bor. Shu kadrni toza fonda qayta oling.") : wait ? "" : uz("Yaxshi ish. Keyingisida yorug'likka ko'proq e'tibor bering."),
          reviewedAt: wait ? undefined : at + DAY } });
    }
    if (id === "dilnoza") put("progress", "dilnoza:27", { sid: id, lid: 27, step: 1 });
  });
  put("meta", "27", { id: "27", video: "", note: uz("Darsga keng va yorug' joyda kiyinib keling: hovliga chiqib, yurib olamiz.") });
  return m;
}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
const store = { get: (k, i) => mem[k + "/" + i], put: (k, i, o) => { mem[k + "/" + i] = o; persist(); },
  all: k => Object.keys(mem).filter(x => x.startsWith(k + "/")).map(x => mem[x]) };
const local = {
  as: "dilnoza",
  user() { return this.as === "teacher" ? { role: "teacher" } : { role: "student", id: this.as }; },
  async state() {
    if (!Object.keys(mem).length) { try { mem = JSON.parse(localStorage.getItem(KEY)) || seed(Date.now()); } catch { mem = seed(Date.now()); } persist(); }
    if (this.as !== "teacher" && store.get("student", this.as)?.archived) this.as = "teacher";
    return structuredClone(view(store, this.user(), Date.now()));
  },
  async act(action, a) {
    const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", c = () => Array.from({ length: 4 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join("");
    const r = act(store, this.user(), action, a, { now: Date.now(), id: () => "s" + Date.now(), code: () => c() + "-" + c(), hash: () => "" });
    return { result: r?.code ? r : null, state: await this.state() };
  },
  async reset() { mem = seed(Date.now()); persist(); },
};
export const api = DEMO ? local : remote;
