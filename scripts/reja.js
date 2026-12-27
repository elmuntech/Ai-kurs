// docs/REJA.md ni dars ma'lumotlaridan yasaydi.
import { writeFileSync } from "node:fs";
import { MONTHS, uz } from "../public/curriculum.js";
import { METHOD as M } from "../public/method.js";
const li = a => a.map(([t, d]) => `- **${t}.** ${d}`).join("\n");
const cell = s => s.replace(/\|/g, "/");
writeFileSync(new URL("../docs/REJA.md", import.meta.url), uz(`# AI videografiya kursi: 6 oylik reja

> Bu fayl \`npm run reja\` bilan yasaladi. O'zgartirish uchun \`public/curriculum.js\` va \`public/method.js\` ni tahrirlang.

**Kim uchun.** ${M.who}

**Natija.** ${M.result}

**Hajmi.** 24 hafta, haftasiga 3 dars, jami 72 dars. Har dars 90 daqiqa, uyda haftasiga 3 soatgacha.

## Oylar

| Oy | Mavzu | Maqsad | Oy loyihasi |
|---|---|---|---|
${MONTHS.map(m => `| ${m.n} | ${m.name} | ${m.goal} | ${m.project} |`).join("\n")}

## Tamoyillar

${li(M.principles)}

## 90 daqiqalik dars

${M.lesson.map(([t, m]) => `- ${m} daqiqa: ${t}`).join("\n")}

## Hafta

${li(M.week)}

## Baholash

${li(M.grading)}

## Gamifikatsiya

${li(M.game)}

## Vositalar

| Oy | Vosita | Xarajat |
|---|---|---|
${M.tools.map(t => `| ${t.join(" | ")} |`).join("\n")}

Tekshirilgan sana: 2026-yil 27-dekabr. Manbalar: [Claude ishlaydigan davlatlar](https://support.claude.com/en/articles/8461763-supported-countries), [Claude narxlari](https://claude.com/pricing), [Google Flow ishlaydigan davlatlar](https://support.google.com/flow/answer/16353544), [ElevenLabs o'zbekcha ovoz](https://elevenlabs.io/text-to-speech/uzbek), [Sora yopilishi](https://www.axios.com/2026/03/24/openai-discontinue-sora-video-app).

## Majburiy qoidalar

${M.rules.map(r => "- " + r).join("\n")}

${MONTHS.map(m => `## ${m.n}-oy. ${m.name}

${m.weeks.map(w => `### ${w.n}-hafta. ${w.name}

| Dars | Mavzu | Vosita | Vazifa |
|---|---|---|---|
${w.lessons.map(l => `| ${l.id} | ${l.title} | ${l.tool} | ${cell(l.task)} |`).join("\n")}`).join("\n\n")}`).join("\n\n")}
`));
