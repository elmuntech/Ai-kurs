import { STAGES, LESSONS, TOTAL, GLOSSARY, lesson, uz } from "./curriculum.js";
import { LEVELS, XP, FREEZES, MAX_FILES, stats, badges, lockReason, isOpen, sent, passed, currentLesson, lessonXp, weekOf } from "./engine.js";
import { TOOLS, SKIP, TOTAL_COST, PRICE_DATE } from "./tools.js";
import { SKILLS, skillText } from "./skills.js";
import { RULES, FORMULAS, compose } from "./prompts.js";
import { METHOD } from "./method.js";
import { art, ic, stars } from "./art.js";
import { api, DEMO, SIDE } from "./api.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pct = (a, b) => Math.round(a / b * 100);
const bar = (a, b, label) => `<div class="bar" role="img" aria-label="${esc(label || pct(a, b) + "%")}"><i style="width:${pct(a, b)}%"></i></div>`;
const MON = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const day = t => { const d = new Date(t); return `${d.getDate()}-${MON[d.getMonth()]}`; };
const color = l => STAGES[l.stage - 1].color;
const usd = n => "$" + (Number.isInteger(n) ? n : n.toFixed(2));
const mb = n => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
const ST = { wait: ["Tekshirilmoqda", "wait", "clock"], ok: ["Qabul qilindi", "ok", "check"], back: ["Tuzatish kerak", "back", "redo"] };
const chip = s => `<span class="chip ${ST[s][1]}">${ic(ST[s][2])}${ST[s][0]}</span>`;
const stageCount = (prog, n) => STAGES[n - 1].lessons.filter(l => sent(prog[l.id])).length;
const ACCEPT = "image/*,video/mp4,video/quicktime,video/webm,audio/*,.pdf,.docx,.xlsx,.txt,.md,.zip";

let S = null;                 // serverdan kelgan holat
const ui = { stage: {}, quiz: {}, invite: null, pick: null, confirm: null, asTeacher: SIDE === "teacher", setup: false, up: null, form: "matn" };
const mem = { get(k) { try { return JSON.parse(localStorage.getItem("kurs:" + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem("kurs:" + k, JSON.stringify(v)); } catch {} } };
const own = k => `${DEMO ? "demo-" + api.as : S.me?.id || "t"}:${k}`;

// ---------- o'quvchi ----------
function rhythm(s, hero) {
  const g = S.me.goal;
  if (!g) return `<section class="card sun"><h3>Haftada nechta dars o'tasiz?</h3><p>O'zingizga va'da bering. Keyin o'zgartirsa bo'ladi.</p><div class="pick end">${[[2, "yengil"], [3, "tavsiya"], [4, "tez"]].map(([n, t]) => `<button data-act="goal" data-n="${n}"><b>${n}</b>${t}</button>`).join("")}</div></section>`;
  const left = Math.max(0, g - s.week), weeks = Math.ceil((TOTAL - s.done) / g);
  return `<section class="card ${hero === "sun" ? "mint" : "sun"}"><div class="row sp"><h3>Haftalik va'dam</h3><button class="link sm" data-act="regoal">O'zgartirish</button></div>
    <div class="disc" role="img" aria-label="${g} darsdan ${s.week} tasi bajarildi">${Array.from({ length: g }, (_, i) => `<i class="${i < s.week ? "on" : ""}">${i < s.week ? ic("check") : i + 1}</i>`).join("")}</div>
    <p class="end">${left ? `Shu hafta yana ${left} ta ish yuklang.` : "Va'dangizni bajardingiz."} ${s.done < TOTAL ? `Shu tezlikda kurs taxminan ${weeks} haftada tugaydi.` : ""}</p>
    <p class="sm"><b>${s.streak} hafta ritmda.</b> Zaxira: ${s.freezes} hafta.</p></section>`;
}
function nextGift(p) {
  const s = SKILLS.find(x => !isOpen(p, x.from));
  return s ? `<section class="card lilac"><h3>Keyingi skill</h3><div class="row" style="flex-wrap:nowrap"><i class="lockic">${ic("lock")}</i><h2>${esc(s.name)}</h2></div><p>${esc(s.what)}</p><p class="sm end">${s.from}-darsda ochiladi</p><a class="btn low" href="#asboblar">Skilllarim</a></section>`
    : `<section class="card lilac"><h3>Skilllar</h3><h2>Hammasi sizda</h2><p>10 ta skillni istalgan loyihada ishlating.</p><a class="btn low end" href="#asboblar">Skilllarim</a></section>`;
}
function nextCost(p) {
  const t = TOOLS.find(x => x.price && !S.tools[x.id]);
  if (!t) return `<section class="card"><h3>Obunalar</h3><h2>Boshqa obuna kerak emas</h2><p class="mute">Ishlatmayotganingizni to'xtatib qo'ying.</p><a class="btn low alt end" href="#asboblar">Xarajatlarim</a></section>`;
  const now = isOpen(p, t.from);
  return `<section class="card"><h3>${now ? "Endi kerak bo'lishi mumkin" : "Keyingi xarajat"}</h3><h2>${esc(t.name)}</h2><p class="mute">${now ? `Oyiga ${usd(t.price)}. Bepul limit yetmasa, bir oylik tarifini oling.` : `Hali olmang. ${t.from}-darsgacha bepul imkon yetadi. Keyin oyiga ${usd(t.price)}.`}</p><a class="btn low alt end" href="#asboblar">Xarajatlarim</a></section>`;
}
function today() {
  const p = S.progress, s = stats(p, S.now), l = lesson(s.current), pr = p[l.id];
  const backs = LESSONS.filter(x => p[x.id]?.sub?.status === "back");
  const last = Object.values(p).filter(x => x.sub?.reviewedAt).sort((a, b) => b.sub.reviewedAt - a.sub.reviewedAt)[0];
  const why = lockReason(p, l.id), all = s.done === TOTAL;
  const near = badges(p, S.now).filter(b => !b.got).sort((a, b) => b.have / b.of - a.have / a.of)[0];
  return `<div class="grid">
  <section class="card w8 hero ${color(l)}">
    <p class="lbig">${l.id}-dars</p>
    <h1>${all ? "Hamma ishni yukladingiz" : esc(l.title)}</h1>
    ${why ? `<p>${esc(why)}</p>` : `<p><b>Dars oxirida:</b> ${esc(l.result)}</p><div class="row"><span class="chip">${ic("clock")}${dur(l.min)}</span><span class="chip">${esc(l.tool)}</span></div>`}
    <div class="row end"><a class="btn" href="#dars-${why ? backs[0]?.id || l.id - 1 : l.id}">${why ? "Ishni ko'rish" : all ? "Yakuniy ish" : pr?.step ? "Davom ettirish" : "Darsni boshlash"}${ic("arrow")}</a></div>
    ${art(l.stage)}
  </section>
  <section class="card ink">
    <div class="row sp"><h3>${s.level}</h3><span class="mute sm">${s.lv + 1}-daraja</span></div>
    <p class="big num">${s.xp}<span class="sm mute"> XP</span></p>
    ${s.next ? `${bar(s.xp - s.floor, s.next[0] - s.floor)}<p class="mute sm">«${s.next[1]}» darajasiga ${s.next[0] - s.xp} XP qoldi</p>` : `<p class="mute">Eng yuqori darajadasiz.</p>`}
  </section>
  ${rhythm(s, color(l))}
  <section class="w12 part"><div class="row sp"><h2>${s.done ? "Yaqin darslar" : "Birinchi darslaringiz"}</h2><a class="link" href="#darslar">Hamma 30 ta dars</a></div>
    ${LESSONS.slice(Math.max(0, Math.min(l.id - 2, TOTAL - 5)), Math.max(0, Math.min(l.id - 2, TOTAL - 5)) + 5).map(x => lrow(x, p)).join("")}
    <div class="pbar"><span class="sm">30 darsdan <b class="num">${s.done}</b> tasi yuklandi</span>${bar(s.done, TOTAL, `30 darsdan ${s.done} tasi`)}</div>
  </section>
  ${nextGift(p)}${nextCost(p)}
  <section class="card ${backs.length ? "coral" : ""}">
    ${last ? `<div class="row sp"><h3>O'qituvchi fikri</h3>${last.sub.status === "ok" ? stars(last.sub.stars) : ""}</div><blockquote>${esc((backs[0] ? p[backs[0].id] : last).sub.comment || "Qabul qilindi.")}</blockquote>
    <a class="btn low ${backs[0] ? "" : "alt"} end" href="#dars-${backs[0]?.id || last.lid}">${backs[0] ? backs[0].id + "-darsni tuzatish" : last.lid + "-darsni ochish"}</a>`
    : near ? `<h3>Birinchi nishon</h3><h2>${esc(near.name)}</h2><p class="mute">${esc(near.how)}. O'qituvchi izohi va yulduzlari ham shu yerda chiqadi.</p>` : ""}
  </section></div>`;
}

// Darslar ro'yxati: 1-dars, 2-dars, 3-dars ... hammasi bitta ustunda
const dur = m => m < 120 ? m + " daqiqa" : `${Math.round(m / 60)} soat`;
function lrow(l, p, teacher) {
  const x = p[l.id], why = teacher || x?.sub ? "" : lockReason(p, l.id), cur = !teacher && !why && l.id === currentLesson(p) && !x?.sub;
  if (why) return `<div class="lrow shut"><i class="lnum ${color(l)}"><b>${l.id}</b>dars</i><span class="ltext"><b>${esc(l.title)}</b><span class="mute">${l.id > 1 ? `${l.id - 1}-dars tugagach ochiladi` : ""}</span></span><span class="ltime"></span><span class="lmark"><i class="lockic">${ic("lock")}</i></span></div>`;
  const mark = teacher ? ic("arrow") : x?.sub ? (x.sub.status === "ok" ? stars(x.sub.stars) : chip(x.sub.status)) : `<span class="btn low">${x?.step ? "Davom etish" : "Boshlash"}${ic("arrow")}</span>`;
  return `<a class="lrow ${cur ? "now" : ""}" href="#dars-${l.id}"><i class="lnum ${color(l)}"><b>${l.id}</b>dars</i><span class="ltext"><b>${esc(l.title)}</b><span class="mute">${esc(l.result)}</span></span><span class="sm mute ltime">${dur(l.min)}</span><span class="lmark">${mark}</span></a>`;
}
function path(teacher) {
  const p = teacher ? {} : S.progress;
  return `<div class="row sp" style="margin:24px 0 24px"><h1>30 ta dars</h1><p class="mute">${teacher ? "Darsni oching: to'liq matni, qanday o'tish va test javoblari ichida." : "Bitta darsni to'liq tugatasiz, vazifasini yuklaysiz, keyin navbatdagisi ochiladi."}</p></div>
  ${STAGES.map(m => `<section class="part" id="m${m.n}"><div class="phead ${m.color}"><div><span class="sm">${m.n}-bosqich, ${m.weeks}</span><h2>${esc(m.name)}</h2><p>${esc(m.goal)}</p></div>${art(m.n)}</div>${m.lessons.map(l => lrow(l, p, teacher)).join("")}</section>`).join("")}`;
}

// Darsda beriladigan narsalar: skill va kerak bo'ladigan obuna
const skillBtns = s => `<div class="row">${api.zip(s) ? `<a class="btn low" href="${api.zip(s)}" download="${s.id}.zip">${ic("down")}Zip olish</a>` : ""}<button class="btn low ${api.zip(s) ? "alt" : ""}" data-act="copySkill" data-id="${s.id}">${ic("copy")}Matnini nusxalash</button></div>`;
const gifts = l => SKILLS.filter(s => s.from === l.id).map(s => `<div class="note lilac row sp"><div style="flex:1 1 260px"><b>Yangi skill: ${esc(s.name)}</b><p>${esc(s.what)}</p></div>${skillBtns(s)}</div>`).join("")
  + TOOLS.filter(t => t.price && t.from === l.id).map(t => `<div class="note sun row sp"><div style="flex:1 1 260px"><b>Shu darsdan olsa bo'ladi: ${esc(t.name)}, oyiga ${usd(t.price)}</b><p>${esc(t.free)}</p></div><a class="btn low" href="#asboblar">Xarajatlarim</a></div>`).join("");
const promptBox = l => l.prompt ? `<div class="prompt"><div class="row sp"><h3>Tayyor prompt</h3><button class="btn low alt" data-act="copy" data-lid="${l.id}">${ic("copy")}Nusxa olish</button></div><pre>${esc(l.prompt)}</pre></div>` : "";
const metaBox = l => { const m = S.meta[l.id]; if (!m || !(m.video || m.note)) return "";
  return `<div class="note row sp"><div style="flex:1 1 240px"><b>O'qituvchidan</b><p>${esc(m.note || "Dars videosini ko'rib chiqing.")}</p></div>${m.video ? `<a class="btn low" href="${esc(m.video)}" target="_blank" rel="noopener noreferrer">${ic("play")}Dars videosi</a>` : ""}</div>`; };
const head = (l, extra = "") => `<div class="lhead ${color(l)}"><div><p class="lbig">${l.id}-dars</p><h1>${esc(l.title)}</h1><div class="row" style="flex-direction:row"><span class="chip">${ic("clock")}${dur(l.min)}</span><span class="chip">${esc(l.tool)}</span><span class="chip">${l.stage}-bosqich</span>${extra}</div></div>${art(l.stage)}</div>`;

const brief = l => `<dl class="brief"><div class="mint"><dt>Dars oxirida qo'lingizda</dt><dd>${esc(l.result)}</dd></div><div><dt>Oldindan kerak</dt><dd>${esc(l.need)}</dd></div></dl>`;
const teachBox = l => l.teach.map(([t, d, ex], i) => `<article class="teach"><i class="lnum ${color(l)}"><b>${i + 1}</b></i><div><h2>${esc(t)}</h2><p>${esc(d)}</p><p class="ex"><b>Misol</b>${esc(ex)}</p></div></article>`).join("");
const errBox = l => `<div><h3 style="margin-bottom:8px">Tiqilib qolsangiz</h3><div class="list">${l.err.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join("")}</div></div>`;
function lessonPage(id) {
  const l = lesson(id), p = S.progress[id], why = p?.sub ? "" : lockReason(S.progress, id);
  // Yopiq darsning ichi ko'rsatilmaydi, faqat uni ochish uchun nima qilish kerakligi
  if (why) { const c = lesson(currentLesson(S.progress)), wait = lockReason(S.progress, c.id); return `<section class="card empty ${color(l)}"><i class="lockic">${ic("lock")}</i><h1>${id}-dars yopiq</h1><p class="lead">${wait ? esc(wait) : c.id !== id - 1 ? `Darslar tartib bilan ochiladi. Siz hozir ${c.id}-darsdasiz.` : `Avval ${c.id}-darsni oxirigacha tugating: o'qing, amaliyot va testni bajaring, vazifani yuklang. Shunda ${id}-dars ochiladi.`}</p><a class="btn" href="#${wait ? "darslar" : "dars-" + c.id}">${wait ? "Darslar ro'yxati" : c.id + "-darsga o'tish"}${ic("arrow")}</a></section>`; }
  const stepOk = (p?.step || 0) >= l.steps.length, quizOk = !l.quiz.length || !!p?.quiz;
  const seen = p?.step || p?.sub || mem.get(own("idea" + id));
  const list = [["idea", "Dars", "O'qib chiqing", !!seen, true], ["steps", "Amaliyot", `${p?.step || 0} / ${l.steps.length} qadam`, stepOk, !!seen],
    ...(l.quiz.length ? [["quiz", "Test", p?.quiz ? `${p.quiz.score} / ${p.quiz.total} to'g'ri` : `${l.quiz.length} ta savol`, !!p?.quiz, stepOk]] : []),
    ["task", l.boss ? "Boss" : "Vazifa", p?.sub ? ST[p.sub.status][0] : "Ishni yuklash", !!p?.sub, stepOk && quizOk]];
  const st = ui.stage[id] || (p?.sub ? "task" : (list.find(x => !x[3]) || list.at(-1))[0]);
  const panes = { idea: () => `${metaBox(l)}${brief(l)}<p class="lead">${esc(l.idea)}</p>${teachBox(l)}<div><button class="btn" data-act="toSteps">Amaliyotga o'tish${ic("arrow")}</button></div>`,
    steps: () => stepsPane(l, p, stepOk, quizOk), quiz: () => quizPane(l, p), task: () => taskPane(l, p) };
  return `${head(l, p?.sub ? chip(p.sub.status) : "")}<div class="lesson"><div class="stages" role="group" aria-label="Dars bosqichlari">${list.map(([k, n, d, ok, open], i) => `<button data-act="stage" data-k="${k}" class="${ok ? "ok" : ""}" ${st === k ? 'aria-current="step"' : ""} ${open ? "" : "disabled"}><i>${ok ? ic("check") : i + 1}</i><span>${n}<small>${d}</small></span></button>`).join("")}</div>
  <section class="card pane">${panes[st]()}</section></div>`;
}
function stepsPane(l, p, stepOk) {
  const n = p?.step || 0;
  return `<div><h2>Qadamma-qadam bajaring</h2><p class="mute">Qadamni bajarib bo'lgach, ustiga bosing. Keyingisi ochiladi.</p></div><ol class="steps">${l.steps.map((s, i) => `<li><button data-act="step" data-n="${i + 1}" class="${i < n ? "ok" : i === n ? "now" : ""}" ${i === n ? "" : "disabled"}><i>${i < n ? ic("check") : i + 1}</i><span><b>${esc(s)}</b><span class="how">${esc(l.how[i])}</span></span></button></li>`).join("")}</ol>${gifts(l)}${promptBox(l)}${errBox(l)}
  ${stepOk ? `<div><button class="btn" data-act="stage" data-k="${l.quiz.length ? "quiz" : "task"}">${l.quiz.length ? "Testga o'tish" : "Vazifaga o'tish"}${ic("arrow")}</button></div>` : ""}`;
}
function quizPane(l, p) {
  const q = ui.quiz[l.id] || {}, done = q.checked;
  return `<div><h2>Tushundingizmi?</h2><p class="mute">${p?.quiz && !done ? `Birinchi natijangiz: ${p.quiz.score} / ${p.quiz.total}. Qayta ishlash mashq uchun, XP o'zgarmaydi.` : "Har to'g'ri javobga 10 XP. Birinchi urinish hisoblanadi."}</p></div>
  <form data-form="quiz" class="list" style="gap:26px">${l.quiz.map(([t, o, a, note], i) => `<fieldset><legend>${esc(t)}</legend>${o.map((x, j) => `<label class="opt ${done ? j === a ? "yes" : q.a[i] === j ? "no" : "" : ""}"><input type="radio" id="q${i}-${j}" name="q${i}" value="${j}" ${done && q.a[i] === j ? "checked" : ""} ${done ? "disabled" : "required"}>${esc(x)}</label>`).join("")}${done ? `<p class="mute">${esc(note)}</p>` : ""}</fieldset>`).join("")}
  <div class="row">${done ? `<button type="button" class="btn" data-act="stage" data-k="task">Vazifaga o'tish${ic("arrow")}</button><button type="button" class="btn alt" data-act="requiz">Qayta ishlash</button>` : `<button class="btn">Javoblarni tekshirish</button>`}</div></form>`;
}
const kind = f => /^image/.test(f.type) ? "img" : /^video/.test(f.type) ? "video" : /^audio/.test(f.type) ? "audio" : "";
function fileCard(f, drop) {
  const u = api.url(f), k = u ? kind(f) : "";
  const body = k === "img" ? `<img src="${esc(u)}" alt="${esc(f.name)}" loading="lazy">` : k === "video" ? `<video src="${esc(u)}" controls preload="metadata" playsinline></video>` : k === "audio" ? `<audio src="${esc(u)}" controls preload="metadata"></audio>` : `<span class="fic">${ic("file")}</span>`;
  return `<li class="file">${body}<span class="row" style="flex-wrap:nowrap"><span style="flex:1;overflow-wrap:anywhere">${u && !DEMO ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(f.name)}</a>` : esc(f.name)}<br><span class="mute sm">${mb(f.size)}</span></span>${drop ? `<button type="button" class="x" data-act="dropFile" data-id="${esc(f.id)}" aria-label="${esc(f.name)} faylini olib tashlash">${ic("x")}</button>` : ""}</span></li>`;
}
const fileList = (files, drop) => files.length ? `<ul class="files">${files.map(f => fileCard(f, drop)).join("")}</ul>` : "";
const draft = id => { const s = S.progress[id]?.sub, b = s?.status === "back"; return { text: "", link: "", files: [], ...(b ? { text: s.text, link: s.link, files: s.files } : {}), ...mem.get(own("draft" + id)) }; };
function taskPane(l, p) {
  const s = p?.sub, d = draft(l.id);
  const top = `<div><h2>${l.boss ? "Boss vazifa" : "Vazifa"}</h2><p class="lead" style="margin-top:10px">${esc(l.task)}</p></div>`;
  const marks = `<div><h3 style="margin-bottom:8px">Ish shu mezonlar bilan tekshiriladi</h3><div class="list">${l.checks.map((c, i) => s && s.status !== "back" ? `<div class="opt">${ic("check")}${esc(c)}</div>` : `<label class="opt"><input type="checkbox" id="c${i}">${esc(c)}</label>`).join("")}</div></div>`;
  const mine = s ? `<div class="note"><b>Yuklagan ishingiz, ${day(s.at)}</b>${fileList(s.files)}<p class="answer">${esc(s.text)}</p>${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">Ish havolasi</a>` : ""}</div>` : "";
  const open = l.id < TOTAL && !lockReason(S.progress, l.id + 1);
  const gift = open && !sent(S.progress[l.id + 1]) ? SKILLS.filter(x => x.from === l.id + 1) : [];
  const next = open ? `${gift.map(g => `<div class="note lilac row"><i class="lockic">${ic("gift")}</i><div style="flex:1"><b>Yangi skill ochildi: ${esc(g.name)}</b><p>${esc(g.what)}</p></div></div>`).join("")}<div><a class="btn" href="#dars-${l.id + 1}">${l.boss ? `${l.stage + 1}-bosqichni boshlash` : `${l.id + 1}-darsni boshlash`}${ic("arrow")}</a></div>` : "";
  if (s?.status === "wait") return `${top}<div class="note sun"><b>Ishingiz o'qituvchida.</b><p>${l.boss ? (l.id < TOTAL ? "Qabul qilinsa, keyingi bosqich ochiladi. Ungacha prompt konstruktorida mashq qiling." : "Bu yakuniy ish. O'qituvchi himoyadan keyin baholaydi.") : l.id + 1 + "-dars ochildi, davom etavering."}</p></div>${mine}${next}`;
  if (s?.status === "ok") return `${top}<div class="note mint"><div class="row sp"><b>${l.boss ? "Boss yengildi" : "Qabul qilindi"}: +${lessonXp(l.id, p)} XP</b>${stars(s.stars)}</div><p>${esc(s.comment)}</p></div>${mine}${next}`;
  const up = ui.up?.lid === l.id ? ui.up : null;
  return `${s ? `<div class="note coral"><b>Nimani tuzatish kerak</b><p>${esc(s.comment)}</p></div>` : ""}${top}${marks}
  <form data-form="submit" class="list" style="gap:16px"><div class="f"><b>Ishingizni yuklang: ${esc(l.up)}</b>${fileList(d.files, true)}
  ${up ? `<div class="drop on"><b id="upt">${esc(up.name)}</b><div class="bar" style="width:min(320px,100%)"><i id="upb" style="width:${Math.round(up.pct * 100)}%"></i></div></div>`
    : d.files.length < MAX_FILES ? `<label class="drop">${ic("up")}<b>${d.files.length ? "Yana fayl qo'shish" : "Faylni tanlang yoki shu yerga tashlang"}</b><span class="mute sm">Rasm, video, ovoz, PDF yoki hujjat</span><input type="file" id="fl" multiple accept="${ACCEPT}"></label>` : ""}</div>
  <label class="f">Fayl katta bo'lsa, havolasi<input id="lnk" name="link" type="url" inputmode="url" placeholder="https://" value="${esc(d.link)}"></label>
  <label class="f">Izoh<textarea id="ans" name="text" maxlength="8000" placeholder="Vazifada so'ralgan izoh, nima qiyin bo'ldi">${esc(d.text)}</textarea></label>
  <div><button class="btn" ${up ? "disabled" : ""}>${s ? "Qayta topshirish" : l.id < TOTAL && !l.boss ? `Topshirish va ${l.id + 1}-darsni ochish` : "Topshirish"}${ic("arrow")}</button></div></form>`;
}
function awards() {
  const s = stats(S.progress, S.now), b = badges(S.progress, S.now), icon = ["check", "star", "book", "redo", "clock", "star"];
  const works = LESSONS.filter(l => sent(S.progress[l.id])).reverse();
  return `<h1 style="margin:24px 0 24px">Yutuqlar</h1><section class="card lilac" style="margin-bottom:16px"><div class="row sp"><h2>${s.level}</h2><b class="num">${s.xp} XP</b></div>
  <ol class="levels">${LEVELS.map(([x, n], i) => `<li class="${i === s.lv ? "now" : i < s.lv ? "past" : ""}">${n}<small>${x} XP</small></li>`).join("")}</ol></section>
  <h2 class="sec">Nishonlar</h2><div class="badges">${b.map((x, i) => `<div class="badge ${x.got ? "got" : ""}"><div class="medal">${x.stage ? art(x.stage) : `<i>${ic(icon[i])}</i>`}</div><h3>${esc(x.name)}</h3><p class="mute sm">${esc(x.how)}</p><p class="sm end">${x.got ? "<b>Olindi</b>" : x.of > 1 ? `${x.have} / ${x.of}` : ""}</p></div>`).join("")}</div>
  <h2 class="sec">Ishlarim</h2>${works.length ? `<div class="list">${works.map(l => { const w = S.progress[l.id].sub; return `<a class="item" href="#dars-${l.id}"><i class="ava ${color(l)}">${l.id}</i><span><b>${esc(l.title)}</b><br><span class="mute sm">${day(w.at)} yuklangan</span></span>${w.status === "ok" ? stars(w.stars) : ""}${chip(w.status)}</a>`; }).join("")}</div>` : `<p class="mute">Yuklagan ishlaringiz shu yerda yig'iladi va portfolioga asos bo'ladi.</p>`}`;
}

// ---------- promptlar ----------
const formVals = f => mem.get(own("form-" + f.id)) || [];
const ready = (f, v) => f.fields.filter((_, i) => v[i]?.trim()).length;
function prompts() {
  const f = FORMULAS.find(x => x.id === ui.form), v = formVals(f), n = ready(f, v);
  return `<h1 style="margin:24px 0 24px">Promptlar</h1><section class="card builder"><div class="row sp"><h2>Prompt konstruktori</h2><div class="seg">${FORMULAS.map(x => `<button data-act="form" data-k="${x.id}" aria-pressed="${x === f}">${esc(x.name)}</button>`).join("")}</div></div>
  <div class="two"><form data-form="build" class="list" style="gap:12px;align-content:start">${f.fields.map(([name, ex], i) => `<label class="f">${esc(name)}<input id="b${i}" name="b${i}" autocomplete="off" placeholder="${esc(ex)}" value="${esc(v[i] || "")}"></label>`).join("")}</form>
  <div class="prompt"><div class="row sp"><h3>Tayyor prompt</h3><span class="chip" id="bn">${n} / ${f.fields.length} qism</span></div><pre id="bo">${esc(compose(f, v))}</pre><div class="row"><button class="btn low" data-act="copyBuild">${ic("copy")}Nusxa olish</button><button class="btn low alt" data-act="fillBuild">Misol bilan to'ldirish</button></div><p class="mute sm">${f.lead ? `Claude'ga yuboring. U ${esc(f.tool)} uchun tayyor matn yozib beradi.` : "Claude'ga yuboring."}</p></div></div></section>
  <h2 class="sec">12 ta oltin qoida</h2><div class="rules">${RULES.map(([t, d, bad, good, id]) => `<section class="card"><div class="row sp"><h3>${esc(t)}</h3><a class="chip" href="#dars-${id}">${id}-dars</a></div><p class="mute">${esc(d)}</p><p class="bad"><b>Oldin</b>${esc(bad)}</p><p class="good"><b>Keyin</b>${esc(good)}</p></section>`).join("")}</div>
  <h2 class="sec">Lug'at</h2><section class="card">${`<dl class="gloss">${GLOSSARY.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`}</section>`;
}

// ---------- asboblar ----------
const nextPay = at => { let t = new Date(at), i = 0; const d0 = t.getDate(); while (t <= S.now) { i++; t = new Date(at); t.setDate(1); t.setMonth(t.getMonth() + i); t.setDate(Math.min(d0, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); } return day(t); };
const monthly = tools => Object.values(tools).reduce((s, t) => s + t.price, 0);
function toolCard(t, T) {
  const got = !T && S.tools[t.id], open = T || isOpen(S.progress, t.from);
  const state = T || !t.price ? "" : got ? `<div class="note mint"><b>Olindi: ${day(got.at)}, ${usd(got.price)}</b><p>Keyingi to'lov taxminan ${nextPay(got.at)}. Kerak bo'lmasa, undan oldin xizmatning o'zida to'xtating.</p><button class="link" data-act="toolOff" data-id="${t.id}">Obunani to'xtatdim</button></div>`
    : open ? `<form data-form="tool" data-tool="${t.id}" class="row" style="align-items:end"><label class="f" style="flex:1 1 120px">To'lagan narxim, $<input id="p-${t.id}" name="price" inputmode="decimal" required value="${t.price}"></label><button class="btn low">Oldim</button></form>`
    : `<p class="row"><i class="lockic">${ic("lock")}</i><b>Hali olmang. ${t.from}-darsgacha kerak emas.</b></p>`;
  return `<section class="card w6 ${got ? "" : open ? "" : "dim"}"><div class="row sp"><h2>${esc(t.name)}</h2><b class="num">${t.price ? `${usd(t.price)} / oy` : "Bepul"}</b></div><p>${esc(t.use)}</p><dl class="sm"><div><dt>Qachon</dt><dd>${t.from}-darsdan${t.pays ? `, kursda ${t.pays} oy` : ""}</dd></div><div><dt>Bepul imkon</dt><dd>${esc(t.free)}</dd></div><div><dt>To'xtatish</dt><dd>${esc(t.stop)}</dd></div></dl><div class="end">${state}</div><a class="sm" href="${t.url}" target="_blank" rel="noopener noreferrer">Rasmiy narx sahifasi</a></section>`;
}
function toolsPage() {
  const T = S.role === "teacher", have = SKILLS.filter(s => T || isOpen(S.progress, s.from)).length;
  return `<h1 style="margin:24px 0 24px">Asboblar</h1><section class="card" style="margin-bottom:16px"><div class="row sp"><h2>Tayyor skilllar</h2><span class="mute">${have} / ${SKILLS.length} ochildi</span></div><p class="mute">Claude'da Customize, keyin Skills bo'limiga (yangi ko'rinishda Plugins, Add) yuklang. Bitta skill bitta ishni har safar bir xil sifatda qiladi.</p>
  <div class="skills">${SKILLS.map(s => { const o = T || isOpen(S.progress, s.from), c = STAGES[lesson(s.from).stage - 1]; return `<div class="skill ${o ? c.color : "shut"}"><div class="row sp"><i class="lockic">${ic(o ? "tool" : "lock")}</i><span class="sm">${s.from}-dars</span></div><h3>${esc(s.name)}</h3><p class="sm">${esc(s.what)}</p>${o ? `<div class="end">${skillBtns(s)}</div>` : ""}</div>`; }).join("")}</div></section>
  <div class="grid"><section class="card ink"><h3>${T ? "Bitta o'quvchi, butun kurs" : "Hozir oyiga"}</h3><p class="big num">${usd(T ? Math.round(TOTAL_COST) : monthly(S.tools))}</p><p class="mute">${T ? "Hamma obuna o'z vaqtida olinib, o'z vaqtida to'xtatilsa." : `Butun kursga reja: taxminan ${usd(Math.round(TOTAL_COST))}. Uch oyga bo'linadi.`}</p></section>
  <section class="card w8"><h2>Bularni olmang</h2><dl class="gloss">${SKIP.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></section>
  ${TOOLS.map(t => toolCard(t, T)).join("")}</div><p class="mute sm" style="margin-top:16px">Narxlar AQSH uchun, ${PRICE_DATE} da tekshirilgan. O'zbekistonda soliq va bank kursi sabab farq qilishi mumkin.</p>`;
}

// ---------- o'qituvchi ----------
const queue = () => S.students.flatMap(s => Object.values(s.progress).filter(p => p.sub?.status === "wait").map(p => ({ s, p, l: lesson(p.lid) }))).sort((a, b) => a.p.sub.at - b.p.sub.at);
function people() {
  const rows = S.students.map(s => { const last = Math.max(0, ...Object.values(s.progress).map(p => p.sub?.at || 0)); return { ...s, st: stats(s.progress, S.now), last, quiet: weekOf(S.now) - weekOf(last || s.at) }; });
  const q = queue(), boss = q.filter(x => x.l.boss).length, inv = ui.invite;
  return `<div class="grid"><section class="card w7 sun"><h3>Tekshirishni kutmoqda</h3><p class="big num">${q.length}</p><p>${boss ? `${boss} tasi boss: o'quvchi keyingi bosqichga o'ta olmay turibdi.` : q.length ? "O'quvchi javobingizni kutyapti." : "Hamma ish tekshirilgan."}</p><div class="end"><a class="btn" href="#tekshirish">Tekshirish${ic("arrow")}</a></div></section>
  <form data-form="add" class="card w5 lilac"><h2>O'quvchi qo'shish</h2><label class="f">Ism va familiya<input id="nm" name="name" required maxlength="80" autocomplete="off"></label><div class="end"><button class="btn">Qo'shish</button></div></form>
  ${inv ? `<section class="card w12 ink"><h3>${esc(inv.name)} uchun ${inv.login ? "login va parol" : "kirish kodi"}</h3>${inv.login ? `<p>Login: <b>${esc(inv.login)}</b></p>` : ""}<p class="code num">${esc(inv.code)}</p><p class="mute">${DEMO ? "Sinov rejimida bu login va parol faqat shu brauzerda ishlaydi." : "Kod faqat hozir ko'rinadi. Yo'qolsa, yangisini berasiz."}</p><div class="row"><button class="btn" data-act="copyInvite">${ic("copy")}Taklif matnini nusxalash</button><button class="btn alt" data-act="closeInvite">Yopish</button></div></section>` : ""}
  ${rows.length ? rows.map(r => { const l = lesson(r.st.current), why = lockReason(r.progress, l.id); return `<section class="card w6 person"><div class="row sp"><div class="row"><span class="ava ${color(l)}">${esc(r.name[0])}</span><div><h2>${esc(r.name)}</h2><span class="mute sm">${r.st.level}, ${r.st.xp} XP</span></div></div>${r.quiet >= 2 ? `<span class="chip back">${r.quiet} haftadan beri ish yo'q</span>` : `<span class="chip">${r.last ? `Oxirgi ish: ${day(r.last)}` : "Hali boshlamagan"}</span>`}</div>
    <div class="ten" role="img" aria-label="30 darsdan ${r.st.done} tasi yuklandi">${STAGES.map(s => `<i class="${s.color}"><b style="width:${pct(stageCount(r.progress, s.n), 3)}%"></b></i>`).join("")}</div>
    <p><b>${l.id}-dars. ${esc(l.title)}</b><br><span class="mute">${why ? esc(why) : `${r.progress[l.id]?.step || 0} / ${l.steps.length} qadam bajarilgan`}</span></p>
    <dl class="facts"><div><dt>Shu hafta</dt><dd>${r.st.week}${r.goal ? ` / ${r.goal}` : ""} ish</dd></div><div><dt>Ritm</dt><dd>${r.st.streak} hafta</dd></div><div><dt>Obunalari</dt><dd>${usd(monthly(r.tools))} / oy</dd></div></dl>
    ${Object.keys(r.tools).length ? `<p class="sm mute">${Object.values(r.tools).map(t => esc(TOOLS.find(x => x.id === t.tool).name)).join(", ")}</p>` : ""}
    <div class="row end">${ui.confirm === r.id ? `<button class="btn low" data-act="archive" data-id="${r.id}">Ha, chiqarish</button><button class="btn low alt" data-act="confirm">Bekor</button>` : `<button class="btn low alt" data-act="newCode" data-id="${r.id}">${DEMO ? "Yangi parol" : "Yangi kod"}</button><button class="btn low alt" data-act="confirm" data-id="${r.id}">Kursdan chiqarish</button>`}</div></section>`; }).join("") : `<section class="card w12 empty">${art(1)}<h2>Hali o'quvchi yo'q</h2><p class="mute">Ismini yozib, kod oling va unga yuboring.</p></section>`}</div>`;
}
function review() {
  const q = queue();
  if (!q.length) return `<section class="card empty mint">${art(10)}<h2>Hamma ish tekshirilgan</h2><p>Yangi vazifa kelsa, shu yerda chiqadi.</p></section>`;
  const key = x => x.s.id + ":" + x.l.id, cur = q.find(x => key(x) === ui.pick) || q[0], { s, p, l } = cur;
  return `<h1 style="margin:24px 0 24px">Tekshirish</h1><div class="grid"><div class="w5 list" style="align-content:start">${q.map(x => `<button class="item" data-act="pick" data-k="${key(x)}" ${x === cur ? 'aria-current="true"' : ""}><i class="ava ${color(x.l)}">${x.l.id}</i><span><b>${esc(x.s.name)}</b><br><span class="mute sm">${esc(x.l.title)}</span></span><span class="sm mute">${day(x.p.sub.at)}</span></button>`).join("")}</div>
  <section class="card w7 pane"><div class="row sp"><h2>${esc(s.name)}</h2><span class="chip">${l.id}-dars${l.boss ? ", boss" : ""}${p.sub.tries > 1 ? `, ${p.sub.tries}-urinish` : ""}</span></div><div><h3>Vazifa</h3><p class="mute">${esc(l.task)}</p></div>
  <div class="note"><b>Yuklangan ish</b>${fileList(p.sub.files)}<p class="answer">${esc(p.sub.text) || "Izoh yozilmagan"}</p>${p.sub.link ? `<a href="${esc(p.sub.link)}" target="_blank" rel="noopener noreferrer">${esc(p.sub.link)}</a>` : ""}</div>
  ${p.sub.comment ? `<div class="note coral"><b>Oldingi izohingiz</b><p>${esc(p.sub.comment)}</p></div>` : ""}
  <form data-form="review" data-sid="${s.id}" data-lid="${l.id}" class="list" style="gap:18px"><div><h3 style="margin-bottom:8px">Mezonlar</h3><div class="list">${l.checks.map((c, i) => `<label class="opt"><input type="checkbox" id="k${i}">${esc(c)}</label>`).join("")}</div></div>
  <fieldset><legend>Baho</legend><div class="three">${[[1, "Bajarilgan"], [2, "Hamma mezon bor"], [3, "O'zidan qo'shgan"]].map(([n, t]) => `<label class="opt"><input type="radio" id="s${n}" name="stars" value="${n}" ${n === 2 ? "checked" : ""}><span>${stars(n)}<br>${t}</span></label>`).join("")}</div></fieldset>
  <label class="f">Izoh<textarea id="cm" name="comment" maxlength="2000" placeholder="Avval nima yaxshi chiqqanini, keyin bitta aniq tuzatishni yozing."></textarea></label>
  <div class="row"><button class="btn" name="ok" value="1">Qabul qilish</button><button class="btn alt" name="ok" value="0">Tuzatishga qaytarish</button></div></form></section></div>`;
}
function teacherLesson(id) {
  const l = lesson(id), m = S.meta[id] || {};
  return `${head(l)}<div class="grid"><section class="card w7 pane">${brief(l)}<p class="lead">${esc(l.idea)}</p>${teachBox(l)}<div><h2 style="margin-bottom:8px">Amaliyot</h2><ol class="learn">${l.steps.map((x, i) => `<li><b>${i + 1}.</b><span>${esc(x)}<span class="how">${esc(l.how[i])}</span></span></li>`).join("")}</ol></div>${gifts(l)}${promptBox(l)}${errBox(l)}<div class="note"><b>Vazifa</b><p>${esc(l.task)}</p></div></section>
  <div class="w5 list" style="align-content:start;gap:16px"><section class="card sun"><h2>Darsni qanday o'tasiz</h2><ol class="learn">${["Boshlanishi", "Ko'rsatib berish", "E'tibor bering"].map((t, i) => `<li><b>${i + 1}.</b><span><b>${t}</b><br>${esc(l.tutor[i])}</span></li>`).join("")}</ol></section><form data-form="meta" data-lid="${id}" class="card lilac"><h3>O'quvchiga ko'rinadigan qo'shimcha</h3><label class="f">Dars videosi havolasi<input id="mv" name="video" type="url" placeholder="https://" value="${esc(m.video)}"></label><label class="f">Eslatma<textarea id="mn" name="note" maxlength="2000">${esc(m.note)}</textarea></label><div><button class="btn low">Saqlash</button></div></form>
  <section class="card"><h3>Tekshirish mezonlari</h3><ul class="learn">${l.checks.map(x => `<li>${ic("check")}${esc(x)}</li>`).join("")}</ul></section>
  ${l.quiz.length ? `<section class="card"><h3>Test javoblari</h3><dl>${l.quiz.map(q => `<div><dt>${esc(q[0])}</dt><dd>${esc(q[1][q[2]])}</dd></div>`).join("")}</dl></section>` : ""}
  <div class="row">${id > 1 ? `<a class="btn low alt" style="background:var(--card)" href="#dars-${id - 1}">${ic("back")}Oldingi</a>` : ""}${id < TOTAL ? `<a class="btn low" href="#dars-${id + 1}">Keyingi${ic("arrow")}</a>` : ""}</div></div></div>`;
}
const defs = a => `<dl>${a.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`;
const method = () => `<div class="grid"><section class="card w8 hero mint" style="grid-row:auto;min-height:360px"><h1>Metodika</h1><p>${esc(METHOD.result)}</p><p class="sm">${esc(METHOD.who)}</p>${art(10)}</section>
<section class="card ink"><h3>Hajmi</h3><p class="big num">30</p><p>dars: 10 bosqich, haftasiga 3 ta. Bitta uchrashuv 90 daqiqa.</p><p class="mute">9 bosqich bir haftadan, oxirgisi film uchun 3 hafta. Jami 12 hafta.</p></section>
<section class="card w12"><h2>Bitta uchrashuv, 90 daqiqa</h2><ol class="mins">${METHOD.lesson.map(([t, m]) => `<li style="flex:${m}"><b>${m} daqiqa</b>${esc(t)}</li>`).join("")}</ol></section>
<section class="card w6"><h2>Tamoyillar</h2>${defs(METHOD.principles)}</section><section class="card w6 lilac"><h2>O'yin qoidalari</h2>${defs(METHOD.game)}</section>
<section class="card w5 sun"><h2>Baholash</h2>${defs(METHOD.grading)}</section>
<section class="card w7 coral"><h2>Majburiy qoidalar</h2><ul class="learn">${METHOD.rules.map(r => `<li>${ic("check")}${esc(r)}</li>`).join("")}</ul></section>
<section class="card w12"><h2>Bosqichlar natijasi</h2><table class="stack"><thead><tr><th>Bosqich</th><th>Vaqti</th><th>Boss vazifa</th></tr></thead><tbody>${STAGES.map(s => `<tr><td data-l="Bosqich"><b>${s.n}. ${esc(s.name)}</b></td><td data-l="Vaqti">${s.weeks}</td><td data-l="Boss vazifa">${esc(s.project)}</td></tr>`).join("")}</tbody></table></section></div>`;

// ---------- umumiy ----------
const login = () => `<div class="login"><div class="lilac">${art(7)}<h1>AI bilan video qilishni noldan o'rganing</h1></div><div class="card">
<h2>${ui.asTeacher ? ui.setup ? "Parol qo'yish" : "O'qituvchi kabineti" : DEMO ? "O'quvchi kabineti" : "Darsga kirish"}</h2><form data-form="login">${ui.asTeacher ? `${ui.setup ? `<label class="f">Bir martalik kod<input name="setup" required autocomplete="off" maxlength="40"></label>` : ""}<label class="f">${ui.setup ? "Yangi parol, kamida 10 belgi" : "Parol"}<input name="password" type="password" autocomplete="${ui.setup ? "new" : "current"}-password" ${ui.setup ? 'minlength="10"' : ""} required></label>` : DEMO ? `<label class="f">Login<input name="login" required autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="f">Parol<input name="password" type="password" autocomplete="current-password" required></label>` : `<label class="f">O'qituvchi bergan kod<input name="code" required autocomplete="off" autocapitalize="characters" placeholder="ABCD-2345" maxlength="12"></label>`}<button class="btn">${ui.setup && ui.asTeacher ? "Saqlab kirish" : "Kirish"}${ic("arrow")}</button></form>
${SIDE === "student" ? `<p class="mute">${DEMO ? "Login va parolni" : "Kodni"} o'qituvchingiz beradi.</p>` : SIDE && DEMO ? "" : SIDE ? `<button class="mute" style="min-height:44px;text-decoration:underline" data-act="setup">${ui.setup ? "Parolim bor" : "Birinchi marta kiryapman"}</button>` : `<button class="mute" style="min-height:44px;text-decoration:underline" data-act="who">${ui.asTeacher ? "Men o'quvchiman" : "Men o'qituvchiman"}</button>`}</div></div>`;
const NAV = { student: [["bugun", "Bugun", "home"], ["darslar", "Darslar", "path"], ["promptlar", "Promptlar", "pen"], ["asboblar", "Asboblar", "tool"], ["yutuqlar", "Yutuqlar", "star"]],
  teacher: [["asosiy", "Asosiy", "users"], ["tekshirish", "Tekshirish", "task"], ["dastur", "Darslar", "path"], ["promptlar", "Promptlar", "pen"], ["asboblar", "Asboblar", "tool"], ["metodika", "Metodika", "book"]] };

function render() {
  if (!S) { $("#app").innerHTML = uz(login()); return; }
  const T = S.role === "teacher", nav = NAV[S.role], h = location.hash.slice(1);
  const lm = /^dars-(\d+)$/.exec(h), id = lm && lesson(+lm[1]) ? +lm[1] : 0, oy = /^bosqich-(\d+)$/.exec(h);
  const page = id || oy ? (T ? "dastur" : "darslar") : nav.some(n => n[0] === h) ? h : nav[0][0];
  const views = T ? { asosiy: people, tekshirish: review, dastur: () => id ? teacherLesson(id) : path(true), promptlar: prompts, asboblar: toolsPage, metodika: method }
    : { bugun: today, darslar: () => id ? lessonPage(id) : path(false), promptlar: prompts, asboblar: toolsPage, yutuqlar: awards };
  const n = T ? queue().length : LESSONS.filter(l => S.progress[l.id]?.sub?.status === "back").length;
  const demo = !DEMO ? "" : SIDE ? `<div class="demo"><span>Sinov rejimi: natijalar faqat shu brauzerda saqlanadi.</span>${T ? ui.confirm === "reset" ? `<button class="btn low" data-act="reset">Ha, hammasini tozalash</button><button class="btn low alt" data-act="confirm">Bekor</button>` : `<button style="text-decoration:underline;min-height:40px" data-act="confirm" data-id="reset">Boshidan boshlash</button>` : ""}</div>`
    : `<div class="demo"><div class="seg">${[["dilnoza", "O'quvchi, 7-bosqich"], ["yangi", "Yangi o'quvchi"], ["teacher", "O'qituvchi"]].map(([k, t]) => `<button data-act="as" data-k="${k}" aria-pressed="${api.as === k}">${t}</button>`).join("")}</div><span>Namuna: ismlar va natijalar o'ylab topilgan.</span><button data-act="reset" style="text-decoration:underline;min-height:40px">Boshidan</button></div>`;
  const name = T ? uz("O'qituvchi") : S.me.name;
  $("#app").innerHTML = uz(`<div class="shell">${demo}<header><a class="logo" href="#${nav[0][0]}"><i>${ic("play")}</i>AI kurs</a>
  <nav aria-label="Asosiy menyu">${nav.map(([k, t, i]) => `<a href="#${k}" ${page === k ? 'aria-current="page"' : ""}>${ic(i)}<span>${t}</span>${n && k === (T ? "tekshirish" : "darslar") ? `<b>${n}</b>` : ""}</a>`).join("")}</nav>
  <div class="who"><span class="ava">${esc(name[0])}</span>${DEMO && !SIDE ? `<span>${esc(name)}</span>` : `<button data-act="logout" title="Chiqish" aria-label="Chiqish" style="min-width:44px;min-height:44px;display:grid;place-items:center">${ic("out")}</button>`}</div></header><main>${views[page]()}</main></div>`);
  if (oy) $("#m" + oy[1])?.scrollIntoView();
}
let tt;
const toast = m => { const t = $("#toast"); t.textContent = uz(m); t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 4200); };
function boom() {
  const b = document.createElement("div"); b.className = "boom";
  b.innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .6}s;background:${["#ff5b2e", "#ffd75e", "#7c5cf5", "#a5e5c1", "#a9d6ff"][i % 5]}"></i>`).join("");
  document.body.append(b); setTimeout(() => b.remove(), 3200);
}
let busy = false;
async function run(f) {
  if (busy) return; busy = true;
  try { await f(); } catch (e) { toast(e.message); } finally { busy = false; }
}
const send = async (action, a) => { const r = await api.act(action, a); if (!r) { S = null; render(); throw new Error(uz("Qayta kiring: sessiya tugagan.")); } S = r.state; return r.result; };
const lid = () => +location.hash.slice(6);
const go = h => { if (location.hash === "#" + h) { render(); scrollTo(0, 0); } else location.hash = h; };
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); toast(m); } catch { toast("Nusxa olinmadi. Matnni belgilab, qo'lda nusxalang."); } };

const acts = {
  stage: d => { ui.stage[lid()] = d.k; render(); $(".lesson")?.scrollIntoView({ block: "start" }); },
  toSteps: () => { mem.set(own("idea" + lid()), 1); acts.stage({ k: "steps" }); },
  step: d => run(async () => { await send("step", { lid: lid(), step: +d.n }); ui.stage[lid()] = "steps"; render(); $(".steps .now, .pane>div>.btn")?.focus({ preventScroll: true }); if (+d.n === lesson(lid()).steps.length) toast(`Amaliyot tugadi: +${XP.steps} XP`); }),
  requiz: () => { delete ui.quiz[lid()]; render(); },
  copy: d => copy(lesson(+d.lid).prompt, "Prompt nusxalandi. Claude'ga qo'ying va [ ] ichini o'zingiznikiga almashtiring."),
  who: () => { ui.asTeacher = !ui.asTeacher; render(); },
  setup: () => { ui.setup = !ui.setup; render(); },
  logout: () => run(async () => { await api.logout(); S = null; render(); }),
  pick: d => { ui.pick = d.k; render(); if (innerWidth < 1080) $(".pane").scrollIntoView(); },
  confirm: d => { ui.confirm = d.id || null; render(); },
  archive: d => run(async () => { await send("archive", { sid: d.id }); ui.confirm = null; render(); toast("O'quvchi kursdan chiqarildi. Ishlari bazada qoldi."); }),
  newCode: d => run(async () => { ui.invite = await send("newCode", { sid: d.id }); render(); scrollTo(0, 0); }),
  closeInvite: () => { ui.invite = null; render(); },
  copyInvite: () => copy(uz(`Salom, ${ui.invite.name}! AI video kursiga xush kelibsiz.\nManzil: ${SIDE ? new URL("../oquvchi/", location.href).href : location.origin}\n${ui.invite.login ? `Login: ${ui.invite.login}\nParol` : "Kirish kodingiz"}: ${ui.invite.code}\n${ui.invite.login ? "Parolni" : "Kodni"} hech kimga bermang.`), "Taklif nusxalandi. Telegramdan yuboring."),
  as: d => run(async () => { api.as = d.k; Object.assign(ui, { stage: {}, quiz: {}, invite: null, pick: null, confirm: null, up: null }); S = await api.state(); go(NAV[S.role][0][0]); }),
  reset: () => run(async () => { await api.reset(); ui.confirm = null; ui.stage = {}; ui.quiz = {}; for (const k of Object.keys(localStorage)) if (k.startsWith("kurs:demo-")) localStorage.removeItem(k); S = await api.state(); render(); toast("Namuna boshlang'ich holatga qaytdi."); }),
};
Object.assign(acts, {
  goal: d => run(async () => { await send("goal", { n: +d.n }); render(); toast(`Va'da qabul qilindi: haftasiga ${d.n} ta dars.`); }),
  regoal: () => { S.me.goal = 0; render(); },
  form: d => { ui.form = d.k; render(); },
  copyBuild: () => copy($("#bo").textContent, "Prompt nusxalandi."),
  fillBuild: () => { const f = FORMULAS.find(x => x.id === ui.form), v = formVals(f); mem.set(own("form-" + f.id), f.fields.map(([, ex], i) => v[i]?.trim() ? v[i] : ex)); render(); },
  copySkill: d => copy(skillText(SKILLS.find(s => s.id === d.id)), "Skill matni nusxalandi. Claude'ga qo'yib, «shundan skill yarat» deb yozing."),
  toolOff: d => run(async () => { await send("tool", { tool: d.id, on: false }); render(); toast("Belgilandi. Xizmatning o'zida ham to'xtatganingizni tekshiring."); }),
  dropFile: d => { const id = lid(), x = draft(id); mem.set(own("draft" + id), { ...x, files: x.files.filter(f => f.id !== d.id) }); render(); },
});
// Yuklash uzoq davom etishi mumkin, shu payt boshqa sahifalarda yurish mumkin
async function upload(list) {
  if (ui.up) return toast("Oldingi fayl hali yuklanmoqda.");
  const id = lid(), key = own("draft" + id), room = MAX_FILES - draft(id).files.length, files = [...list].slice(0, room);
  if (list.length > room) toast(`Ko'pi bilan ${MAX_FILES} ta fayl yuklanadi.`);
  try {
    for (const f of files) {
      ui.up = { lid: id, name: f.name, pct: 0 }; if (lid() === id) render();
      const r = await api.upload(f, id, x => { ui.up.pct = x; const b = $("#upb"); if (b) b.style.width = Math.round(x * 100) + "%"; });
      const d = draft(id); mem.set(key, { ...d, files: [...d.files, r] });
    }
  } catch (e) { toast(e.message); }
  ui.up = null; if (lid() === id) render();
}
document.addEventListener("change", e => { if (e.target.id === "fl" && e.target.files.length) upload(e.target.files); });
for (const n of ["dragover", "drop"]) document.addEventListener(n, e => { if (!e.dataTransfer?.types.includes("Files")) return; e.preventDefault(); if (n === "drop" && e.target.closest("label.drop")) upload(e.dataTransfer.files); });
addEventListener("beforeunload", e => { if (ui.up) e.preventDefault(); });
document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b && !b.disabled) acts[b.dataset.act](b.dataset); });
document.addEventListener("input", e => { const f = e.target.closest("[data-form=submit]"); if (f) mem.set(own("draft" + lid()), { ...draft(lid()), text: f.text.value, link: f.link.value });
  if (e.target.closest("[data-form=build]")) { const x = FORMULAS.find(q => q.id === ui.form), v = x.fields.map((_, i) => $("#b" + i).value); mem.set(own("form-" + x.id), v); $("#bo").textContent = compose(x, v); $("#bn").textContent = `${ready(x, v)} / ${x.fields.length} qism`; } });
document.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), k = f.dataset.form, id = lid();
  run(async () => {
    if (k === "login") { S = await api.login(d); $("#toast").classList.remove("on"); ui.asTeacher = SIDE === "teacher"; ui.setup = false; go(NAV[S.role][0][0]); }
    if (k === "quiz") {
      const answers = lesson(id).quiz.map((_, i) => +d["q" + i]), first = !S.progress[id]?.quiz;
      await send("quiz", { lid: id, answers });
      ui.quiz[id] = { checked: true, a: answers }; ui.stage[id] = "quiz"; render();
      const n = answers.filter((a, i) => a === lesson(id).quiz[i][2]).length;
      toast(`${n} / ${answers.length} to'g'ri${first ? `: +${n * XP.quiz} XP` : ""}`);
    }
    if (k === "submit") {
      await send("submit", { lid: id, text: d.text, link: d.link, files: draft(id).files.map(f => f.id) });
      mem.set(own("draft" + id), null); ui.stage[id] = "task"; render(); boom(); $(".lesson").scrollIntoView();
      toast(lesson(id).boss ? "Boss ishi yuklandi. O'qituvchi tekshiradi." : `${id}-dars tugadi, ${id + 1}-dars ochildi.`);
    }
    if (k === "tool") { await send("tool", { tool: f.dataset.tool, on: true, price: d.price.replace(",", ".") }); render(); toast("Yozib qo'yildi. Avtomatik uzaytirish sanasini eslab qoling."); }
    if (k === "add") { ui.invite = await send("addStudent", d); render(); scrollTo(0, 0); }
    if (k === "review") {
      const ok = e.submitter?.value !== "0";
      await send("review", { sid: f.dataset.sid, lid: +f.dataset.lid, ok, stars: +d.stars, comment: d.comment });
      ui.pick = null; render(); scrollTo(0, 0); toast(ok ? "Qabul qilindi." : "Tuzatishga qaytarildi.");
    }
    if (k === "meta") { await send("meta", { lid: +f.dataset.lid, ...d }); render(); toast("Saqlandi. O'quvchilar darsda ko'radi."); }
  });
});
addEventListener("hashchange", () => { render(); if (!location.hash.startsWith("#bosqich-")) scrollTo(0, 0); });
api.state().then(s => { S = s; render(); }).catch(e => { $("#app").innerHTML = `<p class="boot">${esc(e.message)}</p>`; });
// Ikkinchi oynada (o'qituvchi yoki o'quvchi tomonida) nimadir o'zgarsa, bu oyna ham yangilanadi
api.onOther?.(() => !S || ui.up || /INPUT|TEXTAREA|VIDEO|AUDIO/.test(document.activeElement?.tagName) || run(async () => { const x = await api.state(), old = JSON.stringify({ ...S, now: 0 }); if (JSON.stringify({ ...x, now: 0 }) !== old) { S = x; render(); } }));
