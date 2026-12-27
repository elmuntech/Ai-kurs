import { MONTHS, LESSONS, GLOSSARY, lesson, uz } from "./curriculum.js";
import { LEVELS, XP, stats, badges, lockReason, sent, currentLesson, lessonXp, weekOf } from "./engine.js";
import { METHOD } from "./method.js";
import { art, ic, stars } from "./art.js";
import { api, DEMO } from "./api.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pct = (a, b) => Math.round(a / b * 100);
const bar = (a, b, label) => `<div class="bar" role="img" aria-label="${esc(label || pct(a, b) + "%")}"><i style="width:${pct(a, b)}%"></i></div>`;
const MON = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const day = t => { const d = new Date(t); return `${d.getDate()}-${MON[d.getMonth()]}`; };
const color = l => MONTHS[l.month - 1].color;
const ST = { wait: ["Tekshirilmoqda", "wait", "clock"], ok: ["Qabul qilindi", "ok", "check"], back: ["Tuzatish kerak", "back", "redo"] };
const chip = s => `<span class="chip ${ST[s][1]}">${ic(ST[s][2])}${ST[s][0]}</span>`;
const monthDone = (prog, m) => LESSONS.filter(l => l.month === m && sent(prog[l.id])).length;

let S = null;                 // serverdan kelgan holat
const ui = { stage: {}, quiz: {}, invite: null, pick: null, confirm: null, asTeacher: false };
const mem = { get(k) { try { return JSON.parse(localStorage.getItem("kurs:" + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem("kurs:" + k, JSON.stringify(v)); } catch {} } };
const own = k => `${DEMO ? "demo-" + api.as : S.me?.id || "t"}:${k}`;

// ---------- o'quvchi ----------
function today() {
  const p = S.progress, s = stats(p, S.now), l = lesson(s.current), m = MONTHS[l.month - 1], pr = p[l.id];
  const backs = LESSONS.filter(x => p[x.id]?.sub?.status === "back");
  const last = Object.values(p).filter(x => x.sub?.reviewedAt).sort((a, b) => b.sub.reviewedAt - a.sub.reviewedAt)[0];
  const why = lockReason(p, l.id), all = s.done === LESSONS.length;
  const near = badges(p, S.now).filter(b => !b.got).sort((a, b) => b.have / b.of - a.have / a.of)[0];
  const left = Math.max(0, 3 - s.week);
  return `<div class="grid">
  <section class="card w8 hero ${m.color}">
    <div class="row"><span class="chip">${l.month}-oy, ${l.week}-hafta</span><span class="chip">${l.id}-dars</span></div>
    <h1>${all ? "Hamma darsni tugatdingiz" : esc(l.title)}</h1>
    ${why ? `<p>${esc(why)}</p>` : `<ul class="learn" aria-label="Bugun o'rganasiz">${l.points.map(x => `<li>${ic("check")}${esc(x)}</li>`).join("")}</ul>`}
    <div class="row end"><a class="btn" href="#${why ? (backs[0] ? "dars-" + backs[0].id : "vazifalar") : "dars-" + l.id}">${why ? "Vazifani ko'rish" : pr?.step ? "Davom ettirish" : all ? "Yakuniy ish" : "Darsni boshlash"}${ic("arrow")}</a></div>
    ${art(l.month)}
  </section>
  <section class="card ink">
    <div class="row sp"><h3>${s.level}</h3><span class="mute sm">${s.lv + 1}-daraja</span></div>
    <p class="big num">${s.xp}<span class="sm mute"> XP</span></p>
    ${s.next ? `${bar(s.xp - s.floor, s.next[0] - s.floor)}<p class="mute sm">«${s.next[1]}» darajasiga ${s.next[0] - s.xp} XP qoldi</p>` : `<p class="mute">Eng yuqori darajadasiz.</p>`}
  </section>
  <section class="card sun">
    <div class="row sp"><h3>Shu hafta</h3><span class="sm">${s.streak ? `${s.streak} haftadan beri ritmda` : "Ritm 2 vazifadan boshlanadi"}</span></div>
    <div class="disc" role="img" aria-label="3 vazifadan ${s.week} tasi topshirildi">${[1, 2, 3].map(i => `<i class="${i <= s.week ? "on" : ""}">${i <= s.week ? ic("check") : i}</i>`).join("")}</div>
    <p class="end">${left ? `Haftalik maqsadga ${left} ta vazifa qoldi.` : "Haftalik maqsad bajarildi. Dam olsangiz ham bo'ladi."}</p>
  </section>
  <section class="card w12">
    <div class="row sp"><h2>6 oylik yo'l</h2><span class="mute">72 darsdan <b class="num">${s.done}</b> tasi topshirildi</span></div>
    <div class="film">${MONTHS.map(x => { const d = monthDone(p, x.n), off = x.n > l.month; return `<a class="${x.color} ${off ? "off" : ""}" href="#oy-${x.n}"><span class="sm">${x.n}-oy</span><b>${esc(x.name)}</b>${art(x.n)}${bar(d, 12, `12 darsdan ${d} tasi`)}</a>`; }).join("")}</div>
  </section>
  <section class="card ${backs.length ? "coral" : ""}">
    ${last ? `<div class="row sp"><h3>O'qituvchi fikri</h3>${last.sub.status === "ok" ? stars(last.sub.stars) : ""}</div><blockquote>${esc((backs[0] ? p[backs[0].id] : last).sub.comment || "Qabul qilindi.")}</blockquote>
    <a class="btn low ${backs[0] ? "" : "alt"} end" href="#dars-${backs[0]?.id || last.lid}">${backs[0] ? backs[0].id + "-darsni tuzatish" : last.lid + "-darsni ochish"}</a>`
    : `<h3>O'qituvchi fikri</h3><p class="mute">Birinchi vazifani topshirsangiz, o'qituvchi izohi va yulduzlari shu yerda chiqadi.</p>`}
  </section>
  <section class="card"><h3>Guruhdoshlar</h3>
    ${S.mates.length ? `<ul class="mates">${S.mates.slice(0, 4).map(x => `<li><span class="ava">${esc(x.name[0])}</span><span>${esc(x.name)}<br><span class="mute sm">${x.current}-darsda</span></span><span class="sm">${x.week ? `shu hafta ${x.week} ta` : ""}</span></li>`).join("")}</ul>` : `<p class="mute">Guruhingizga boshqalar qo'shilganda shu yerda ko'rinadi.</p>`}
  </section>
  <section class="card"><h3>Eng yaqin nishon</h3>${near ? `<h2>${esc(near.name)}</h2><p class="mute">${esc(near.how)}</p><div class="end">${bar(near.have, near.of)}<p class="sm mute">${near.have} / ${near.of}</p></div>` : "<p>Hamma nishon yig'ildi.</p>"}<a class="btn low alt" href="#yutuqlar">Hamma nishonlar</a></section>
  </div>`;
}

function frame(l, p, teacher) {
  const x = p[l.id], cur = !teacher && l.id === currentLesson(p), why = teacher || x?.sub ? "" : lockReason(p, l.id);
  const cls = x?.sub ? "done" : cur && !why ? "now" : why ? "shut" : "";
  const mark = x?.sub ? (x.sub.status === "ok" ? stars(x.sub.stars) : x.sub.status === "back" ? ic("redo") : ic("clock")) : why ? ic("lock") : cur ? ic("play") : l.project ? ic("star") : "";
  return `<button class="frame ${cls}" data-act="open" data-id="${l.id}" ${why ? `data-why="${esc(why)}"` : ""}><span class="row"><span>${l.id}-dars</span>${mark}</span><span>${esc(l.title)}</span></button>`;
}
function path(teacher) {
  const p = teacher ? {} : S.progress;
  return `<div class="row sp" style="margin:24px 0 24px"><h1>${teacher ? "Dastur" : "Mening yo'lim"}</h1><p class="mute">${teacher ? "Darsni ochib, unga video havolasi va eslatma qo'shing." : "Darslar tartib bilan ochiladi. Kulrang chegarali darslar hali yopiq."}</p></div>
  ${MONTHS.map(m => `<section class="month ${m.color}" id="m${m.n}"><aside><span class="chip" style="justify-self:start;align-self:start">${m.n}-oy</span><h2>${esc(m.name)}</h2><p>${esc(m.goal)}</p>${art(m.n)}<p class="sm"><b>Oy loyihasi:</b> ${esc(m.project)}</p></aside>
  <div class="weeks">${m.weeks.map(w => `<div><h3>${w.n}-hafta. ${esc(w.name)}</h3><div class="frames">${w.lessons.map(l => frame(l, p, teacher)).join("")}</div></div>`).join("")}</div></section>`).join("")}`;
}

const promptBox = l => l.prompt ? `<div class="prompt"><div class="row sp"><h3>Tayyor prompt</h3><button class="btn low alt" data-act="copy" data-lid="${l.id}">${ic("copy")}Nusxa olish</button></div><pre>${esc(l.prompt)}</pre></div>` : "";
const metaBox = l => { const m = S.meta[l.id]; if (!m || !(m.video || m.note)) return "";
  return `<div class="note row sp"><div style="flex:1 1 240px"><b>O'qituvchidan</b><p>${esc(m.note || "Dars videosini ko'rib chiqing.")}</p></div>${m.video ? `<a class="btn low" href="${esc(m.video)}" target="_blank" rel="noopener noreferrer">${ic("play")}Dars videosi</a>` : ""}</div>`; };
const head = (l, extra = "") => `<div class="lhead ${color(l)}"><div><span class="chip">${l.month}-oy, ${l.week}-hafta, ${l.id}-dars</span><h1>${esc(l.title)}</h1><div class="row" style="flex-direction:row"><span class="chip">Vosita: ${esc(l.tool)}</span>${extra}</div></div>${art(l.month)}</div>`;

function lessonPage(id) {
  const l = lesson(id), p = S.progress[id], why = p?.sub ? "" : lockReason(S.progress, id);
  if (why) return `<section class="card empty ${color(l)}">${art(l.month)}<h2>${esc(l.title)}</h2><p>${esc(why)}</p><a class="btn" href="#bugun">Bugungi darsga qaytish</a></section>`;
  const stepOk = (p?.step || 0) >= l.steps.length, quizOk = !l.quiz.length || !!p?.quiz;
  const seen = p?.step || p?.sub || mem.get(own("idea" + id));
  const list = [["idea", "Tushuncha", "Nima va nega", !!seen, true], ["steps", "Amaliyot", `${p?.step || 0} / ${l.steps.length} qadam`, stepOk, !!seen],
    ...(l.quiz.length ? [["quiz", "Test", p?.quiz ? `${p.quiz.score} / ${p.quiz.total} to'g'ri` : `${l.quiz.length} ta savol`, !!p?.quiz, stepOk]] : []),
    ["task", "Vazifa", p?.sub ? ST[p.sub.status][0] : "Topshirish", !!p?.sub, stepOk && quizOk]];
  const st = ui.stage[id] || (p?.sub ? "task" : (list.find(x => !x[3]) || list.at(-1))[0]);
  const panes = { idea: () => `<h2>Nima va nega</h2><p class="lead">${esc(l.idea)}</p><h3>Bugun o'rganasiz</h3><ul class="three">${l.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>${metaBox(l)}<div><button class="btn" data-act="toSteps">Amaliyotga o'tish${ic("arrow")}</button></div>`,
    steps: () => stepsPane(l, p, stepOk, quizOk), quiz: () => quizPane(l, p), task: () => taskPane(l, p) };
  return `${head(l, p?.sub ? chip(p.sub.status) : "")}<div class="lesson"><div class="stages" role="group" aria-label="Dars bosqichlari">${list.map(([k, n, d, ok, open], i) => `<button data-act="stage" data-k="${k}" class="${ok ? "ok" : ""}" ${st === k ? 'aria-current="step"' : ""} ${open ? "" : "disabled"}><i>${ok ? ic("check") : i + 1}</i><span>${n}<small>${d}</small></span></button>`).join("")}</div>
  <section class="card pane">${panes[st]()}</section></div>`;
}
function stepsPane(l, p, stepOk) {
  const n = p?.step || 0;
  return `<div><h2>Qadamma-qadam bajaring</h2><p class="mute">Har qadamni qilib bo'lgach, ustiga bosing.</p></div><ol class="steps">${l.steps.map((s, i) => `<li><button data-act="step" data-n="${i + 1}" class="${i < n ? "ok" : i === n ? "now" : ""}" ${i === n ? "" : "disabled"}><i>${i < n ? ic("check") : i + 1}</i><span>${esc(s)}</span></button></li>`).join("")}</ol>${promptBox(l)}
  ${stepOk ? `<div><button class="btn" data-act="stage" data-k="${l.quiz.length ? "quiz" : "task"}">${l.quiz.length ? "Testga o'tish" : "Vazifaga o'tish"}${ic("arrow")}</button></div>` : ""}`;
}
function quizPane(l, p) {
  const q = ui.quiz[l.id] || {}, done = q.checked;
  return `<div><h2>Tushundingizmi?</h2><p class="mute">${p?.quiz && !done ? `Birinchi natijangiz: ${p.quiz.score} / ${p.quiz.total}. Qayta ishlash mashq uchun, XP o'zgarmaydi.` : "Har to'g'ri javobga 10 XP. Birinchi urinish hisoblanadi."}</p></div>
  <form data-form="quiz" class="list" style="gap:26px">${l.quiz.map(([t, o, a, note], i) => `<fieldset><legend>${esc(t)}</legend>${o.map((x, j) => `<label class="opt ${done ? j === a ? "yes" : q.a[i] === j ? "no" : "" : ""}"><input type="radio" id="q${i}-${j}" name="q${i}" value="${j}" ${done && q.a[i] === j ? "checked" : ""} ${done ? "disabled" : "required"}>${esc(x)}</label>`).join("")}${done ? `<p class="mute">${esc(note)}</p>` : ""}</fieldset>`).join("")}
  <div class="row">${done ? `<button type="button" class="btn" data-act="stage" data-k="task">Vazifaga o'tish${ic("arrow")}</button><button type="button" class="btn alt" data-act="requiz">Qayta ishlash</button>` : `<button class="btn">Javoblarni tekshirish</button>`}</div></form>`;
}
function taskPane(l, p) {
  const s = p?.sub, d = mem.get(own("draft" + l.id)) || { text: s?.status === "back" ? s.text : "", link: s?.status === "back" ? s.link : "" };
  const top = `<div><h2>${l.project ? "Oy loyihasi" : "Vazifa"}</h2><p class="lead" style="margin-top:10px">${esc(l.task)}</p></div>`;
  const marks = `<div><h3 style="margin-bottom:8px">Ish shu mezonlar bilan tekshiriladi</h3><div class="list">${l.checks.map((c, i) => s && s.status !== "back" ? `<div class="opt">${ic("check")}${esc(c)}</div>` : `<label class="opt"><input type="checkbox" id="c${i}">${esc(c)}</label>`).join("")}</div></div>`;
  const mine = s ? `<div class="note"><b>Topshirganingiz, ${day(s.at)}</b><p class="answer">${esc(s.text)}</p>${s.link ? `<a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">Ish havolasi</a>` : ""}</div>` : "";
  const next = l.id < 72 && !lockReason(S.progress, l.id + 1) ? `<div><a class="btn" href="#dars-${l.id + 1}">Keyingi dars${ic("arrow")}</a></div>` : "";
  if (s?.status === "wait") return `${top}<div class="note sun"><b>Ishingiz o'qituvchida.</b><p>${l.project ? "Loyiha qabul qilingach, keyingi oy ochiladi." : "Kutib o'tirmang, keyingi dars ochiq."}</p></div>${mine}${next}`;
  if (s?.status === "ok") return `${top}<div class="note mint"><div class="row sp"><b>Qabul qilindi: +${lessonXp(l.id, p)} XP</b>${stars(s.stars)}</div><p>${esc(s.comment)}</p></div>${mine}${next}`;
  return `${s ? `<div class="note coral"><b>Nimani tuzatish kerak</b><p>${esc(s.comment)}</p></div>` : ""}${top}${marks}
  <form data-form="submit" class="list" style="gap:16px"><label class="f">Javobingiz<textarea id="ans" name="text" maxlength="8000" placeholder="Nima qildingiz, nima qiyin bo'ldi?">${esc(d.text)}</textarea></label>
  <label class="f">Ish havolasi (Drive, YouTube yoki Claude)<input id="lnk" name="link" type="url" inputmode="url" placeholder="https://" value="${esc(d.link)}"></label>
  <div><button class="btn">${s ? "Qayta topshirish" : "Vazifani topshirish"}${ic("arrow")}</button></div></form>`;
}
function tasks() {
  const items = LESSONS.filter(l => sent(S.progress[l.id])).reverse();
  const order = { back: 0, wait: 1, ok: 2 };
  items.sort((a, b) => order[S.progress[a.id].sub.status] - order[S.progress[b.id].sub.status]);
  return `<h1 style="margin:24px 0 24px">Vazifalarim</h1>${items.length ? `<div class="list">${items.map(l => { const s = S.progress[l.id].sub; return `<a class="item" href="#dars-${l.id}"><i class="ava ${color(l)}" style="font-style:normal">${l.id}</i><span><b>${esc(l.title)}</b><br><span class="mute sm">${day(s.at)} topshirilgan</span></span>${s.status === "ok" ? stars(s.stars) : ""}${chip(s.status)}</a>`; }).join("")}</div>`
  : `<section class="card empty">${art(5)}<h2>Hali vazifa topshirmadingiz</h2><p class="mute">Birinchi darsning vazifasi 10-15 daqiqalik ish.</p><a class="btn" href="#dars-1">1-darsni ochish</a></section>`}`;
}
function awards() {
  const s = stats(S.progress, S.now), b = badges(S.progress, S.now);
  const icon = ["check", "star", "book", "redo", "clock", "star"];
  return `<h1 style="margin:24px 0 24px">Yutuqlar</h1><section class="card lilac" style="margin-bottom:16px"><div class="row sp"><h2>${s.level}</h2><b class="num">${s.xp} XP</b></div>
  <ol class="levels">${LEVELS.map(([x, n], i) => `<li class="${i === s.lv ? "now" : i < s.lv ? "past" : ""}">${n}<small>${x} XP</small></li>`).join("")}</ol></section>
  <div class="badges">${b.map((x, i) => `<div class="badge ${x.got ? "got" : ""}"><div class="medal">${x.month ? art(x.month) : `<i>${ic(icon[i])}</i>`}</div><h3>${esc(x.name)}</h3><p class="mute sm">${esc(x.how)}</p><p class="sm end">${x.got ? "<b>Olindi</b>" : x.of > 1 ? `${x.have} / ${x.of}` : ""}</p></div>`).join("")}</div>`;
}
const glossary = () => `<h1 style="margin:24px 0 24px">Lug'at</h1><div class="grid">${GLOSSARY.map(([t, d, id], i) => `<section class="card ${["lilac", "", "sun", "", "mint", "", "sky"][i % 7]}"><h2>${esc(t)}</h2><p>${esc(d)}</p><a class="sm end" href="#dars-${id}">${id}-darsda o'rganiladi</a></section>`).join("")}</div>`;

// ---------- o'qituvchi ----------
const queue = () => S.students.flatMap(s => Object.values(s.progress).filter(p => p.sub?.status === "wait").map(p => ({ s, p, l: lesson(p.lid) }))).sort((a, b) => a.p.sub.at - b.p.sub.at);
function group() {
  const rows = S.students.map(s => { const last = Math.max(0, ...Object.values(s.progress).map(p => p.sub?.at || 0)); return { ...s, st: stats(s.progress, S.now), last, quiet: weekOf(S.now) - weekOf(last || s.at) }; });
  const q = queue().length, late = rows.filter(r => r.quiet >= 2), active = rows.filter(r => r.st.week).length;
  const inv = ui.invite;
  return `<div class="grid"><section class="card w5 sun"><h3>Tekshirishni kutmoqda</h3><p class="big num">${q}</p><p>${q ? "Eng eskisidan boshlang: o'quvchi javobni kutyapti." : "Hamma ish tekshirilgan."}</p><div class="end"><a class="btn" href="#tekshirish">Tekshirish${ic("arrow")}</a></div></section>
  <section class="card"  data-w="3"><h3>Shu hafta faol</h3><p class="big num">${active}<span class="sm mute"> / ${rows.length}</span></p><p class="mute">kamida 1 ta vazifa topshirgan</p></section>
  <section class="card ${late.length ? "coral" : "mint"}"><h3>E'tibor kerak</h3>${late.length ? `<ul>${late.slice(0, 4).map(r => `<li style="padding:4px 0"><b>${esc(r.name)}</b>: ${r.quiet} haftadan beri vazifa yo'q</li>`).join("")}</ul><p class="end sm">Qo'ng'iroq qilib, qaysi qadamda to'xtaganini so'rang.</p>` : "<p>Hamma ritmda ketyapti.</p>"}</section>
  ${inv ? `<section class="card w12 ink"><h3>${esc(inv.name)} uchun kirish kodi</h3><p class="code num">${esc(inv.code)}</p><p class="mute">Kod faqat hozir ko'rinadi. Yo'qolsa, yangisini berasiz.</p><div class="row"><button class="btn" data-act="copyInvite">${ic("copy")}Taklif matnini nusxalash</button><button class="btn alt" data-act="closeInvite">Yopish</button></div></section>` : ""}
  <section class="card w12"><h2>O'quvchilar</h2>${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Ism</th><th>Guruh</th><th>Hozir</th><th>Yo'l</th><th>Shu hafta</th><th>Kirish</th></tr></thead><tbody>${rows.map(r => `<tr><td data-l="Ism"><b>${esc(r.name)}</b></td><td data-l="Guruh">${esc(r.group)}</td><td data-l="Hozir"><span>${r.st.current}-dars<br><span class="mute sm">${esc(lesson(r.st.current).title)}</span></span></td><td data-l="Yo'l">${bar(r.st.done, 72, `72 darsdan ${r.st.done} tasi`)}</td><td data-l="Shu hafta">${r.st.week} ta</td><td data-l="Kirish"><span class="row">${ui.confirm === r.id ? `<button class="btn low" data-act="archive" data-id="${r.id}">Ha, chiqarish</button><button class="btn low alt" data-act="confirm">Bekor</button>` : `<button class="btn low alt" data-act="newCode" data-id="${r.id}">Yangi kod</button><button class="btn low alt" data-act="confirm" data-id="${r.id}">Chiqarish</button>`}</span></td></tr>`).join("")}</tbody></table></div>` : `<p class="mute">Hali o'quvchi yo'q. Pastdan birinchisini qo'shing.</p>`}</section>
  <section class="card w12 lilac"><h2>O'quvchi qo'shish</h2><form data-form="add" class="row" style="align-items:end"><label class="f" style="flex:2 1 220px">Ism va familiya<input id="nm" name="name" required maxlength="80" autocomplete="off"></label><label class="f" style="flex:1 1 140px">Guruh<input id="gr" name="group" maxlength="40" value="1-guruh"></label><button class="btn">Kod olish</button></form></section></div>`;
}
function review() {
  const q = queue();
  if (!q.length) return `<section class="card empty mint">${art(6)}<h2>Hamma ish tekshirilgan</h2><p>Yangi vazifa kelsa, shu yerda chiqadi.</p></section>`;
  const key = x => x.s.id + ":" + x.l.id, cur = q.find(x => key(x) === ui.pick) || q[0], { s, p, l } = cur;
  return `<h1 style="margin:24px 0 24px">Tekshirish</h1><div class="grid"><div class="w5 list" style="align-content:start">${q.map(x => `<button class="item" data-act="pick" data-k="${key(x)}" ${x === cur ? 'aria-current="true"' : ""}><i class="ava ${color(x.l)}" style="font-style:normal">${x.l.id}</i><span><b>${esc(x.s.name)}</b><br><span class="mute sm">${esc(x.l.title)}</span></span><span class="sm mute">${day(x.p.sub.at)}</span></button>`).join("")}</div>
  <section class="card w7 pane"><div class="row sp"><h2>${esc(s.name)}</h2><span class="chip">${l.id}-dars${p.sub.tries > 1 ? `, ${p.sub.tries}-urinish` : ""}</span></div><div><h3>Vazifa</h3><p class="mute">${esc(l.task)}</p></div>
  <div class="note"><b>Javob</b><p class="answer">${esc(p.sub.text) || "Matn yozilmagan"}</p>${p.sub.link ? `<a href="${esc(p.sub.link)}" target="_blank" rel="noopener noreferrer">${esc(p.sub.link)}</a>` : ""}</div>
  ${p.sub.comment ? `<div class="note coral"><b>Oldingi izohingiz</b><p>${esc(p.sub.comment)}</p></div>` : ""}
  <form data-form="review" data-sid="${s.id}" data-lid="${l.id}" class="list" style="gap:18px"><div><h3 style="margin-bottom:8px">Mezonlar</h3><div class="list">${l.checks.map((c, i) => `<label class="opt"><input type="checkbox" id="k${i}">${esc(c)}</label>`).join("")}</div></div>
  <fieldset><legend>Baho</legend><div class="three">${[[1, "Bajarilgan"], [2, "Hamma mezon bor"], [3, "O'zidan qo'shgan"]].map(([n, t]) => `<label class="opt"><input type="radio" id="s${n}" name="stars" value="${n}" ${n === 2 ? "checked" : ""}><span>${stars(n)}<br>${t}</span></label>`).join("")}</div></fieldset>
  <label class="f">Izoh<textarea id="cm" name="comment" maxlength="2000" placeholder="Avval nima yaxshi chiqqanini, keyin bitta aniq tuzatishni yozing."></textarea></label>
  <div class="row"><button class="btn" name="ok" value="1">Qabul qilish</button><button class="btn alt" name="ok" value="0">Tuzatishga qaytarish</button></div></form></section></div>`;
}
function teacherLesson(id) {
  const l = lesson(id), m = S.meta[id] || {};
  return `${head(l)}<div class="grid"><section class="card w7 pane"><p class="lead">${esc(l.idea)}</p><div><h3>O'quvchi o'rganadi</h3><ul class="learn">${l.points.map(x => `<li>${ic("check")}${esc(x)}</li>`).join("")}</ul></div><div><h3 style="margin-bottom:8px">Amaliyot</h3><ol class="learn">${l.steps.map((x, i) => `<li><b>${i + 1}.</b>${esc(x)}</li>`).join("")}</ol></div>${promptBox(l)}<div class="note"><b>Vazifa</b><p>${esc(l.task)}</p></div></section>
  <div class="w5 list" style="align-content:start;gap:16px"><form data-form="meta" data-lid="${id}" class="card lilac"><h3>O'quvchiga ko'rinadigan qo'shimcha</h3><label class="f">Dars videosi havolasi<input id="mv" name="video" type="url" placeholder="https://" value="${esc(m.video)}"></label><label class="f">Eslatma<textarea id="mn" name="note" maxlength="2000">${esc(m.note)}</textarea></label><div><button class="btn low">Saqlash</button></div></form>
  <section class="card"><h3>Tekshirish mezonlari</h3><ul class="learn">${l.checks.map(x => `<li>${ic("check")}${esc(x)}</li>`).join("")}</ul></section>
  ${l.quiz.length ? `<section class="card"><h3>Test javoblari</h3><dl>${l.quiz.map(q => `<div><dt>${esc(q[0])}</dt><dd>${esc(q[1][q[2]])}</dd></div>`).join("")}</dl></section>` : ""}
  <div class="row">${id > 1 ? `<a class="btn low alt" style="background:var(--card)" href="#dars-${id - 1}">${ic("back")}Oldingi</a>` : ""}${id < 72 ? `<a class="btn low" href="#dars-${id + 1}">Keyingi${ic("arrow")}</a>` : ""}</div></div></div>`;
}
const defs = a => `<dl>${a.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`;
const method = () => `<div class="grid"><section class="card w8 hero mint" style="grid-row:auto;min-height:360px"><h1>Metodika</h1><p>${esc(METHOD.result)}</p><p class="sm">${esc(METHOD.who)}</p>${art(6)}</section>
<section class="card ink"><h3>Hajmi</h3><p class="big num">72</p><p>dars: 24 hafta, haftasiga 3 ta. Har dars 90 daqiqa.</p><p class="mute">6 oyda 2 hafta zaxira qoladi.</p></section>
<section class="card w12"><h2>Bitta dars, 90 daqiqa</h2><ol class="mins">${METHOD.lesson.map(([t, m]) => `<li style="flex:${m}"><b>${m} daqiqa</b>${esc(t)}</li>`).join("")}</ol></section>
<section class="card w6"><h2>Tamoyillar</h2>${defs(METHOD.principles)}</section><section class="card w6 lilac"><h2>O'yin qoidalari</h2>${defs(METHOD.game)}</section>
<section class="card w6 sun"><h2>Baholash</h2>${defs(METHOD.grading)}</section><section class="card w6"><h2>Hafta tuzilishi</h2>${defs(METHOD.week)}</section>
<section class="card w12"><h2>Vositalar va xarajat</h2><table class="stack"><thead><tr><th>Oy</th><th>Vosita</th><th>Xarajat</th></tr></thead><tbody>${METHOD.tools.map(t => `<tr><td data-l="Oy"><b>${t[0]}</b></td><td data-l="Vosita">${esc(t[1])}</td><td data-l="Xarajat">${esc(t[2])}</td></tr>`).join("")}</tbody></table></section>
<section class="card w12 coral"><h2>Majburiy qoidalar</h2><ul class="learn">${METHOD.rules.map(r => `<li>${ic("check")}${esc(r)}</li>`).join("")}</ul></section></div>`;

// ---------- umumiy ----------
const login = () => `<div class="login"><div class="lilac">${art(3)}<h1>AI bilan video qilishni noldan o'rganing</h1></div><div class="card">
<h2>${ui.asTeacher ? "O'qituvchi" : "Darsga kirish"}</h2><form data-form="login">${ui.asTeacher ? `<label class="f">Parol<input name="password" type="password" autocomplete="current-password" required></label>` : `<label class="f">O'qituvchi bergan kod<input name="code" required autocomplete="off" autocapitalize="characters" placeholder="ABCD-2345" maxlength="12"></label>`}<button class="btn">Kirish${ic("arrow")}</button></form>
<button class="mute" style="min-height:44px;text-decoration:underline" data-act="who">${ui.asTeacher ? "Men o'quvchiman" : "Men o'qituvchiman"}</button></div></div>`;
const NAV = { student: [["bugun", "Bugun", "home"], ["yol", "Yo'l", "path"], ["vazifalar", "Vazifalar", "task"], ["yutuqlar", "Yutuqlar", "star"], ["lugat", "Lug'at", "book"]],
  teacher: [["guruh", "Guruh", "users"], ["tekshirish", "Tekshirish", "task"], ["dastur", "Dastur", "path"], ["metodika", "Metodika", "book"]] };

function render() {
  if (!S) { $("#app").innerHTML = uz(login()); return; }
  const T = S.role === "teacher", nav = NAV[S.role], h = location.hash.slice(1);
  const lm = /^dars-(\d+)$/.exec(h), id = lm && lesson(+lm[1]) ? +lm[1] : 0, oy = /^oy-([1-6])$/.exec(h);
  const page = id ? (T ? "dastur" : "yol") : oy && !T ? "yol" : nav.some(n => n[0] === h) ? h : nav[0][0];
  const views = T ? { guruh: group, tekshirish: review, dastur: () => id ? teacherLesson(id) : path(true), metodika: method }
    : { bugun: today, yol: () => id ? lessonPage(id) : path(false), vazifalar: tasks, yutuqlar: awards, lugat: glossary };
  const n = T ? queue().length : LESSONS.filter(l => S.progress[l.id]?.sub?.status === "back").length;
  const demo = DEMO ? `<div class="demo"><div class="seg">${[["dilnoza", "O'quvchi, 3-oyda"], ["yangi", "Yangi o'quvchi"], ["teacher", "O'qituvchi"]].map(([k, t]) => `<button data-act="as" data-k="${k}" aria-pressed="${api.as === k}">${t}</button>`).join("")}</div><span>Namuna: ismlar va natijalar o'ylab topilgan.</span><button data-act="reset" style="text-decoration:underline;min-height:40px">Boshidan</button></div>` : "";
  const name = T ? uz("O'qituvchi") : S.me.name;
  $("#app").innerHTML = uz(`<div class="shell">${demo}<header><a class="logo" href="#${nav[0][0]}"><i>${ic("play")}</i>AI kurs</a>
  <nav aria-label="Asosiy menyu">${nav.map(([k, t, i]) => `<a href="#${k}" ${page === k ? 'aria-current="page"' : ""}>${ic(i)}<span>${t}</span>${n && k === (T ? "tekshirish" : "vazifalar") ? `<b>${n}</b>` : ""}</a>`).join("")}</nav>
  <div class="who"><span class="ava">${esc(name[0])}</span>${DEMO ? `<span>${esc(name)}</span>` : `<button data-act="logout" title="Chiqish" aria-label="Chiqish" style="min-width:44px;min-height:44px;display:grid;place-items:center">${ic("out")}</button>`}</div></header><main>${views[page]()}</main></div>`);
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
  open: d => d.why ? toast(d.why) : go("dars-" + d.id),
  stage: d => { ui.stage[lid()] = d.k; render(); $(".lesson")?.scrollIntoView({ block: "start" }); },
  toSteps: () => { mem.set(own("idea" + lid()), 1); acts.stage({ k: "steps" }); },
  step: d => run(async () => { await send("step", { lid: lid(), step: +d.n }); ui.stage[lid()] = "steps"; render(); $(".steps .now, .pane>div>.btn")?.focus({ preventScroll: true }); if (+d.n === lesson(lid()).steps.length) toast(`Amaliyot tugadi: +${XP.steps} XP`); }),
  requiz: () => { delete ui.quiz[lid()]; render(); },
  copy: d => copy(lesson(+d.lid).prompt, "Prompt nusxalandi. Claude'ga qo'ying va [ ] ichini o'zingiznikiga almashtiring."),
  who: () => { ui.asTeacher = !ui.asTeacher; render(); },
  logout: () => run(async () => { await api.logout(); S = null; render(); }),
  pick: d => { ui.pick = d.k; render(); if (innerWidth < 1080) $(".pane").scrollIntoView(); },
  confirm: d => { ui.confirm = d.id || null; render(); },
  archive: d => run(async () => { await send("archive", { sid: d.id }); ui.confirm = null; render(); toast("O'quvchi guruhdan chiqarildi. Ishlari bazada qoldi."); }),
  newCode: d => run(async () => { ui.invite = await send("newCode", { sid: d.id }); render(); scrollTo(0, 0); }),
  closeInvite: () => { ui.invite = null; render(); },
  copyInvite: () => copy(uz(`Salom, ${ui.invite.name}! AI videografiya kursiga xush kelibsiz.\nManzil: ${location.origin}\nKirish kodingiz: ${ui.invite.code}\nKodni hech kimga bermang.`), "Taklif nusxalandi. Telegramdan yuboring."),
  as: d => run(async () => { api.as = d.k; Object.assign(ui, { stage: {}, quiz: {}, invite: null, pick: null, confirm: null }); S = await api.state(); go(NAV[S.role][0][0]); }),
  reset: () => run(async () => { await api.reset(); ui.stage = {}; ui.quiz = {}; for (const k of Object.keys(localStorage)) if (k.startsWith("kurs:demo-")) localStorage.removeItem(k); S = await api.state(); render(); toast("Namuna boshlang'ich holatga qaytdi."); }),
};
document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b && !b.disabled) acts[b.dataset.act](b.dataset); });
document.addEventListener("input", e => { const f = e.target.closest("[data-form=submit]"); if (f) mem.set(own("draft" + lid()), { text: f.text.value, link: f.link.value }); });
document.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), k = f.dataset.form, id = lid();
  run(async () => {
    if (k === "login") { S = await api.login(d); ui.asTeacher = false; go(NAV[S.role][0][0]); }
    if (k === "quiz") {
      const answers = lesson(id).quiz.map((_, i) => +d["q" + i]), first = !S.progress[id]?.quiz;
      await send("quiz", { lid: id, answers });
      ui.quiz[id] = { checked: true, a: answers }; ui.stage[id] = "quiz"; render();
      const n = answers.filter((a, i) => a === lesson(id).quiz[i][2]).length;
      toast(`${n} / ${answers.length} to'g'ri${first ? `: +${n * XP.quiz} XP` : ""}`);
    }
    if (k === "submit") {
      await send("submit", { lid: id, text: d.text, link: d.link });
      mem.set(own("draft" + id), null); ui.stage[id] = "task"; render(); boom(); $(".lesson").scrollIntoView();
      toast("Vazifa topshirildi. O'qituvchi tekshiradi.");
    }
    if (k === "add") { ui.invite = await send("addStudent", d); render(); scrollTo(0, 0); }
    if (k === "review") {
      const ok = e.submitter?.value !== "0";
      await send("review", { sid: f.dataset.sid, lid: +f.dataset.lid, ok, stars: +d.stars, comment: d.comment });
      ui.pick = null; render(); scrollTo(0, 0); toast(ok ? "Qabul qilindi." : "Tuzatishga qaytarildi.");
    }
    if (k === "meta") { await send("meta", { lid: +f.dataset.lid, ...d }); render(); toast("Saqlandi. O'quvchilar darsda ko'radi."); }
  });
});
addEventListener("hashchange", () => { render(); if (!location.hash.startsWith("#oy-")) scrollTo(0, 0); });
api.state().then(s => { S = s; render(); }).catch(e => { $("#app").innerHTML = `<p class="boot">${esc(e.message)}</p>`; });
