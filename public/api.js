// Bitta interfeys, ikki xil manba: haqiqiy server yoki brauzerdagi demo.
import { act, view, canUpload } from "./engine.js";
import { LESSONS, uz } from "./curriculum.js";
import { art } from "./art.js";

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
  url: f => "/files/" + f.id, zip: s => `/skills/${s.id}.zip`,
  // fetch yuklash foizini bermaydi, shuning uchun XMLHttpRequest
  upload: (file, lid, progress) => new Promise((ok, no) => {
    const x = new XMLHttpRequest(), fail = m => no(new Error(uz(m)));
    x.open("POST", `/api/upload?lid=${lid}&name=${encodeURIComponent(file.name)}`);
    x.setRequestHeader("Content-Type", "application/octet-stream");
    x.upload.onprogress = e => e.lengthComputable && progress(e.loaded / e.total);
    x.onerror = () => fail("Fayl yuklanmadi. Internetni tekshirib, qayta urinib ko'ring.");
    x.onload = () => { let o = {}; try { o = JSON.parse(x.responseText); } catch {}
      x.status === 200 ? ok(o.file) : fail(x.status === 401 ? "Sessiya tugagan. Sahifani yangilab, qayta kiring." : o.error || "Fayl yuklanmadi."); };
    x.send(file);
  }),
};

// ---- demo ----
const KEY = "ai-kurs-demo-2", blobs = new Map();
let mem = {};
function seed(now) {
  const m = {}, put = (k, i, o) => { m[k + "/" + i] = o; }, DAY = 864e5, cur = 21, sid = "dilnoza";
  put("student", sid, { id: sid, name: "Dilnoza Karimova", goal: 3, at: now - 47 * DAY });
  put("student", "yangi", { id: "yangi", name: "Sardor Rahimov", at: now });
  for (const L of LESSONS.slice(0, cur - 1)) {
    const at = now - Math.round(((cur - L.id) * 2.3 - 1.6) * DAY), status = L.id === 19 ? "back" : L.id === 20 ? "wait" : "ok", fid = "namuna" + L.id;
    put("file", fid, { id: fid, sid, lid: L.id, name: `${L.id}-dars-natija.png`, type: "image/png", size: 412000 + L.id * 9100 });
    put("progress", sid + ":" + L.id, { sid, lid: L.id, step: L.steps.length, doneAt: at, quiz: { score: L.quiz.length - (L.id % 7 === 0 ? 1 : 0), total: L.quiz.length },
      sub: { files: [fid], text: uz("Mezonlarni birma-bir tekshirdim. Birinchi urinish noaniq chiqdi, promptni qisqartirgach ancha yaxshilandi."), link: "", at, status, tries: 1,
        stars: status === "ok" ? (L.boss ? 3 : 2 + (L.id % 3 === 1)) : 0, reviewedAt: status === "wait" ? undefined : at + DAY / 2,
        comment: status === "back" ? uz("Harakat chiroyli chiqibdi. Lekin promptda ikkita harakat bor, shuning uchun qo'li buzilgan. Faqat bittasini qoldirib, qayta yarating.") : status === "ok" ? uz("Aniq va toza ish. Keyingisida yorug'likni ham promptda yozing.") : "" } });
  }
  put("progress", sid + ":" + cur, { sid, lid: cur, step: 1 });
  put("tool", sid + ":claude", { sid, tool: "claude", price: 20, at: now - 22 * DAY });
  put("tool", sid + ":google", { sid, tool: "google", price: 19.99, at: now - 4 * DAY });
  put("meta", String(cur), { id: cur, video: "", note: uz("Avval kredit jadvalini tuzing, keyin yaratishni boshlang.") });
  return m;
}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
const store = { get: (k, i) => mem[k + "/" + i], put: (k, i, o) => { mem[k + "/" + i] = o; persist(); },
  del: (k, i) => { delete mem[k + "/" + i]; persist(); },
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
  // Demoda fayl faqat sahifa ochiq turganda ko'rinadi, hech qayerga yuborilmaydi
  url: f => f.id.startsWith("namuna") ? "data:image/svg+xml," + encodeURIComponent(art(LESSONS[+f.id.slice(6) - 1].stage)) : blobs.get(f.id) || "",
  zip: () => "",
  async upload(file, lid, progress) {
    canUpload(store, this.user(), lid);
    const f = { id: "f" + Date.now() + blobs.size, sid: this.as, lid, name: file.name, type: file.type, size: file.size };
    blobs.set(f.id, URL.createObjectURL(file)); store.put("file", f.id, f); progress(1);
    return { id: f.id, name: f.name, type: f.type, size: f.size };
  },
  async reset() { mem = seed(Date.now()); persist(); },
};
export const api = DEMO ? local : remote;
