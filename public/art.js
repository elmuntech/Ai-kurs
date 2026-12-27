// Plastilinga o'xshash hajmli rasmlar. Yorug'lik doim chap yuqoridan tushadi.
const defs = `<defs><radialGradient id="lit" cx=".28" cy=".18" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="dim" cx=".35" cy=".25" r=".95"><stop offset=".5" stop-color="#1b0f3a" stop-opacity="0"/><stop offset="1" stop-color="#1b0f3a" stop-opacity=".42"/></radialGradient></defs>`;
const clay = (tag, c) => `<${tag} fill="${c}"/><${tag} fill="url(#dim)"/><${tag} fill="url(#lit)"/>`;
const r = (x, y, w, h, q, c) => clay(`rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}"`, c);
const e = (x, y, a, b, c) => clay(`ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"`, c);
const p = (d, c) => clay(`path d="${d}"`, c);
const flat = (x, y, a, b, c, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" opacity="${o}"/>`;
const eyes = (x, y, g = 26) => flat(x, y, 7, 10, "#1b1a21") + flat(x + g, y, 7, 10, "#1b1a21") + flat(x - 2, y - 4, 2.4, 3, "#fff") + flat(x + g - 2, y - 4, 2.4, 3, "#fff");
const smile = (x, y) => `<path d="M${x - 11} ${y}q11 12 22 0" fill="none" stroke="#1b1a21" stroke-width="5" stroke-linecap="round"/>`;
const ground = (w = 104) => flat(160, 290, w, 14, "#1b0f3a", .2);
const reel = (x, y, s, c, h) => e(x, y, s, s, c) + [0, 72, 144, 216, 288].map(a => { const t = a * Math.PI / 180; return flat(x + Math.cos(t) * s * .56, y + Math.sin(t) * s * .56, s * .19, s * .19, h); }).join("") + flat(x, y, s * .12, s * .12, h);

const scenes = [
  // Kompyuter
  () => ground() + p("M136 214h48l10 54h-68z", "#8f79ea") + r(92, 260, 136, 22, 11, "#a48ff5") + r(42, 48, 236, 178, 34, "#ff7a4d") + r(60, 66, 200, 128, 20, "#fff3e0") + eyes(146, 118) + smile(159, 142) + e(268, 262, 26, 20, "#ffd75e") + `<path d="M268 243v12" stroke="#1b1a21" stroke-width="4" stroke-linecap="round"/>`,
  // Suhbat va quti
  () => ground() + p("M84 44h152a40 40 0 0 1 40 40v50a40 40 0 0 1-40 40h-84l-44 34v-34h-24a40 40 0 0 1-40-40V84a40 40 0 0 1 40-40z", "#7c5cf5") + e(112, 109, 14, 14, "#fff") + e(160, 109, 14, 14, "#fff") + e(208, 109, 14, 14, "#fff") + r(150, 196, 118, 88, 20, "#ff7a4d") + r(140, 180, 138, 34, 14, "#ff9a7a") + r(196, 180, 26, 104, 6, "#fff3e0") + e(78, 256, 28, 28, "#8fe0b4"),
  // Qalam
  () => ground() + `<g transform="rotate(38 160 160)">${r(126, 40, 68, 34, 16, "#ff9fb0") + r(126, 66, 68, 20, 4, "#dcd6ea") + r(126, 84, 68, 126, 8, "#ffd75e") + r(148, 84, 24, 126, 4, "#ffe695") + p("M126 206h68l-34 66z", "#fff3e0") + p("M149 251h22l-11 21z", "#3a3548")}</g>` + p("M70 52l11 27 28 11-28 11-11 27-11-27-28-11 28-11z", "#7c5cf5") + p("M256 196l8 20 21 8-21 8-8 20-8-20-21-8 21-8z", "#fff") + e(108, 176, 13, 13, "#8fe0b4"),
  // Asbob qutisi
  () => ground(118) + `<path d="M116 122V92a24 24 0 0 1 24-24h40a24 24 0 0 1 24 24v30" fill="none" stroke="#3a3548" stroke-width="18" stroke-linecap="round"/>` + r(40, 158, 240, 124, 28, "#ff7a4d") + r(32, 112, 256, 66, 26, "#ff9a7a") + r(134, 150, 52, 52, 16, "#ffd75e") + e(160, 176, 9, 9, "#3a3548") + eyes(92, 222, 136) + `<g transform="rotate(18 252 74)">${r(236, 28, 34, 92, 14, "#7c5cf5")}</g>` + e(76, 82, 26, 26, "#a9d6ff"),
  // Lupa va ustunlar
  () => ground() + r(48, 186, 48, 96, 16, "#8fe0b4") + r(108, 140, 48, 142, 16, "#ffd75e") + r(168, 92, 48, 190, 16, "#7c5cf5") + `<g transform="rotate(-42 214 226)">${r(200, 226, 28, 76, 14, "#3a3548")}</g>` + e(172, 158, 66, 66, "#ff7a4d") + e(172, 158, 48, 48, "#e4f2ff") + eyes(159, 150) + smile(172, 172),
  // Rasm va mo'yqalam
  () => ground() + r(36, 44, 200, 190, 30, "#ff7a4d") + r(56, 64, 160, 150, 16, "#bfe2ff") + e(172, 104, 22, 22, "#ffd75e") + `<svg x="56" y="64" width="160" height="150" viewBox="56 64 160 150">${p("M40 222l62-84 46 56 26-28 60 64z", "#5fc894")}</svg>` + `<g transform="rotate(28 252 200)">${r(240, 96, 24, 118, 12, "#7c5cf5") + r(238, 206, 28, 26, 6, "#ffd75e") + p("M238 230h28q2 34-14 50-16-16-14-50z", "#3a3548")}</g>`,
  // Kinokamera
  () => ground(96) + p("M146 200h28l58 84h-26l-46-62-46 62H88z", "#3a3548") + reel(112, 74, 46, "#ff7a4d", "#7d2c10") + reel(196, 66, 54, "#ffd75e", "#8a6410") + r(56, 110, 172, 104, 30, "#7c5cf5") + p("M222 140l54-26a10 10 0 0 1 14 9v78a10 10 0 0 1-14 9l-54-26z", "#a48ff5") + e(112, 162, 36, 36, "#fff3e0") + e(112, 162, 25, 25, "#2a2536") + flat(103, 152, 7, 7, "#fff", .85) + e(198, 136, 9, 9, "#ff4b2b"),
  // Mikrofon
  () => ground(92) + `<path d="M92 142a68 68 0 0 0 136 0M160 210v52" fill="none" stroke="#3a3548" stroke-width="15" stroke-linecap="round"/>` + r(108, 260, 104, 26, 13, "#3a3548") + r(112, 34, 96, 152, 48, "#7c5cf5") + `<path d="M132 74h56M132 98h56" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>` + eyes(147, 128) + smile(160, 148) + r(36, 118, 20, 60, 10, "#ffd75e") + r(8, 134, 18, 30, 9, "#8fe0b4") + r(264, 118, 20, 60, 10, "#ffd75e") + r(294, 134, 18, 30, 9, "#8fe0b4"),
  // Xlopushka
  () => ground() + `<g transform="rotate(-13 60 116)">${r(48, 76, 226, 44, 14, "#2f2b3b")}${[70, 124, 178, 232].map(x => `<path d="M${x} 78h24l-20 40h-24z" fill="#fff3e0"/>`).join("")}</g>` + r(48, 122, 226, 160, 28, "#7c5cf5") + e(160, 202, 50, 50, "#fff3e0") + p("M146 176q0-8 8-4l36 24q7 6 0 12l-36 24q-8 4-8-4z", "#ff5b2e") + p("M262 44l9 22 23 9-23 9-9 22-9-22-23-9 23-9z", "#ffd75e"),
  // Kubok
  () => ground(84) + `<path d="M98 82H62q-6 72 56 80M222 82h36q6 72-56 80" fill="none" stroke="#e0a81c" stroke-width="18" stroke-linecap="round"/>` + p("M92 50h136v66q0 72-68 82-68-10-68-82z", "#ffd75e") + r(148, 190, 24, 50, 8, "#e9b52e") + r(104, 232, 112, 50, 18, "#7c5cf5") + reel(160, 110, 38, "#ff7a4d", "#7d2c10"),
];
export const art = n => `<svg class="art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 310" aria-hidden="true">${defs}${scenes[n - 1]()}</svg>`;

const icons = {
  home: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  path: "M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0-.1M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-6h6",
  task: "M8 4h8v3H8zM6 5.5H5v15h14v-15h-1M8.5 13l2.5 2.5 4.5-5",
  star: "M12 3.5l2.600 5.5 6 .8-4.400 4.200 1.100 6-5.300-3-5.300 3 1.100-6L3.400 9.800l6-.8z",
  book: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  gift: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-5 0-6-4-3.500-4S12 7 12 7zM12 7c5 0 6-4 3.500-4S12 7 12 7z",
  tool: "M4 8h16v12H4zM9 8V5h6v3M4 13h16M12 12v3",
  pen: "M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4",
  down: "M12 4v12M7 11l5 5 5-5M4 20h16", up: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4", x: "M6 6l12 12M18 6L6 18", file: "M6 3h8l4 4v14H6zM14 3v4h4",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z",
  check: "M5 12.5l4.5 4.5L19 7.5", play: "M8 5l11 7-11 7z", arrow: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6", copy: "M9 9h11v11H9zM5 15H4V4h11v1", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2",
  out: "M14 4h5v16h-5M4 12h11M11 8l4 4-4 4", redo: "M4 10a8 8 0 1 1 1.5 7M4 4v6h6",
};
export const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
export const stars = (n, of = 3) => `<span class="stars" role="img" aria-label="${n} yulduz">${Array.from({ length: of }, (_, i) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${i < n ? "on" : ""}"><path d="${icons.star}"/></svg>`).join("")}</span>`;
