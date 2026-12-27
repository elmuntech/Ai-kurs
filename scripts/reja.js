// docs/REJA.md (qisqa reja) va docs/DARSLAR.md (30 darsning to'liq kitobi) ni yasaydi.
import { writeFileSync } from "node:fs";
import { STAGES, LESSONS, uz } from "../public/curriculum.js";
import { METHOD as M } from "../public/method.js";
import { TOOLS, SKIP, TOTAL_COST, PRICE_DATE } from "../public/tools.js";
import { SKILLS } from "../public/skills.js";

const li = a => a.map(([t, d]) => `- **${t}.** ${d}`).join("\n");
const row = a => `| ${a.map(x => String(x).replaceAll("|", "/")).join(" | ")} |`;
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");

const text = `# AI video kursi: 3 oylik reja

> Bu fayl \`npm run reja\` bilan yasaladi. O'zgartirish uchun \`public/\` ichidagi \`curriculum.js\`, \`method.js\`, \`tools.js\` va \`skills.js\` ni tahrirlang.

**Kim uchun.** ${M.who}

**Natija.** ${M.result}

**Hajmi.** 12 hafta, 10 bosqich, 30 dars. Haftasiga 3 dars, bitta uchrashuv 90 daqiqa. Oxirgi bosqichga film uchun 3 hafta beriladi.

## Bosqichlar

${table(["Bosqich", "Vaqti", "Maqsad", "Boss vazifa"], STAGES.map(s => [`${s.n}. ${s.name}`, s.weeks, s.goal, s.project]))}

## Obunalar: nima, qachon, qancha

${table(["Vosita", "Narxi, oyiga", "Qachon olinadi", "Kursda necha oy", "Ungacha bepul"], TOOLS.map(t => [t.name, t.price ? "$" + t.price : "bepul", t.from + "-dars", t.pays || "-", t.free]))}

Bitta o'quvchiga butun kurs: taxminan **$${Math.round(TOTAL_COST)}**. Narxlar AQSH uchun, ${PRICE_DATE} da tekshirilgan, O'zbekistonda farq qilishi mumkin.

Olmaslik kerak: ${SKIP.map(([t, d]) => `${t} (${d.slice(0, -1)})`).join("; ")}.

## O'quvchiga beriladigan skilllar

${table(["Skill", "Ochiladi", "Nima qiladi"], SKILLS.map(s => [s.name, s.from + "-dars", s.what]))}

## Tamoyillar

${li(M.principles)}

## Bitta uchrashuv, 90 daqiqa

${M.lesson.map(([t, m]) => `- ${m} daqiqa: ${t}`).join("\n")}

## Gamifikatsiya

${li(M.game)}

## Baholash

${li(M.grading)}

## Majburiy qoidalar

${M.rules.map(r => "- " + r).join("\n")}

## Darslar

Har darsning to'liq matni: [DARSLAR.md](DARSLAR.md).

${STAGES.map(s => `### ${s.n}-bosqich. ${s.name}\n\n${table(["Dars", "Mavzu", "Vosita", "Nima yuklanadi"], s.lessons.map(l => [l.id, l.title, l.tool, l.task]))}`).join("\n\n")}

## Manbalar

- [Claude narxlari](https://claude.com/pricing)
- [Claude'ga skill yuklash](https://support.claude.com/en/articles/12512180-use-skills-in-claude)
- [Google Flow kreditlari](https://support.google.com/flow/answer/16526234)
- [Google Flow ishlaydigan davlatlar](https://support.google.com/flow/answer/16353544)
- [Higgsfield narxlari](https://higgsfield.ai/blog/higgsfield-pricing-explained)
- [ElevenLabs narxlari](https://elevenlabs.io/pricing)
- [Make narxlari](https://www.make.com/en/pricing)
`;
writeFileSync(new URL("../docs/REJA.md", import.meta.url), uz(text));

const nums = a => a.map((x, i) => `${i + 1}. ${x}`).join("\n");
const dars = l => `## ${l.id}-dars. ${l.title}

**Vaqti:** ${l.min < 120 ? l.min + " daqiqa" : Math.round(l.min / 60) + " soat"}. **Vosita:** ${l.tool}.

**Dars oxirida qo'lingizda:** ${l.result}

**Oldindan kerak:** ${l.need}

${l.idea}

${l.teach.map(([t, d, ex], i) => `### ${i + 1}. ${t}\n\n${d}\n\n> **Misol.** ${ex.replace(/</g, "\\<")}`).join("\n\n")}

### Amaliyot

${l.steps.map((x, i) => `${i + 1}. **${x}**\n   ${l.how[i]}`).join("\n").replace(/<(?=\/?[a-z])/g, "\\<")}

${l.prompt ? "### Tayyor prompt\n\n```text\n" + l.prompt + "\n```\n\n" : ""}### Vazifa

${l.task}

Qabul qilish mezoni:

${l.checks.map(x => "- " + x).join("\n")}

### Tiqilib qolsangiz

${l.err.map(([q, a]) => `- **${q}.** ${a}`).join("\n")}

### O'qituvchiga

${nums(l.tutor)}`;
const book = `# AI video kursi: 30 ta dars

> Bu fayl \`npm run reja\` bilan yasaladi. Matnni \`public/curriculum.js\` va \`public/matn1.js\`, \`matn2.js\`, \`matn3.js\` da tahrirlang.

${table(["Dars", "Mavzu", "Dars oxirida qo'lingizda"], LESSONS.map(l => [l.id, l.title, l.result]))}

${LESSONS.map(dars).join("\n\n---\n\n")}
`;
writeFileSync(new URL("../docs/DARSLAR.md", import.meta.url), uz(book));
