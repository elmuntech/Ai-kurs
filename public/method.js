// Metodika: o'qituvchi sahifasi va docs/REJA.md shu yerdan yasaladi.
import { uz } from "./curriculum.js";
const deep = v => typeof v === "string" ? uz(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;

export const METHOD = deep({
  who: "Kompyuterni oddiy darajada ishlatadigan, AI bilan hali ishlamagan, videografiyani o'rganmoqchi bo'lgan odam. Kod yozish o'rgatilmaydi.",
  result: "6 oydan keyin o'quvchi Claude'da o'z ish tizimini qurgan, telefon va AI bilan video qila oladigan, portfoliosida 6 ta loyihasi va bitta haqiqiy mijoz ishi bor mutaxassis bo'ladi.",
  principles: [
    ["Har darsda bitta natija", "O'quvchi darsdan bilim bilan emas, tayyor narsa bilan chiqadi: papka, prompt, kadr, video."],
    ["Avval ko'radi, keyin birga, keyin o'zi", "O'qituvchi ko'rsatadi, guruh takrorlaydi, so'ng har kim o'z mavzusida qiladi."],
    ["Vosita emas, usul", "AI vositalari har oy o'zgaradi. Kadr, hikoya va to'g'ri topshiriq berish esa qoladi."],
    ["AI yordamchi, rejissyor siz", "Tanlash, tekshirish va javobgarlik doim odamda. Har oyda halollik qoidasi takrorlanadi."],
    ["Har oy avvalgisining ustiga quriladi", "1-oy ssenariysi 3-oyda raskadrovkaga, 4-oyda animatikka, 5-oyda filmga aylanadi."],
  ],
  lesson: [["Takror va uy ishi", 10], ["Yangi tushuncha, sodda o'xshatish bilan", 15], ["O'qituvchi bilan birga bajarish", 25], ["O'z mavzusida mustaqil ish", 30], ["2-3 ishni ko'rish va xulosa", 10]],
  week: [["1-dars", "Yangi tushuncha"], ["2-dars", "Shu tushunchada ko'nikma"], ["3-dars", "Kichik amaliy ish"], ["Uyda", "Haftasiga jami 3 soatgacha vazifa"]],
  grading: [
    ["1 yulduz", "Vazifa bajarilgan, mezonlarning asosiy qismi bor"],
    ["2 yulduz", "Hamma mezon bajarilgan"],
    ["3 yulduz", "Hamma mezon bajarilgan va o'quvchi o'zidan nimadir qo'shgan"],
    ["Qaytarildi", "Mezon yetishmaydi. O'qituvchi aniq nimani tuzatishni yozadi, ball kamaymaydi"],
  ],
  game: [
    ["Darvoza", "Vazifa topshirilsa, keyingi dars darhol ochiladi. Oy loyihasini esa o'qituvchi qabul qilishi kerak."],
    ["XP", "Amaliyot 20, testdagi har to'g'ri javob 10, qabul qilingan ish 60-100, oy loyihasi yana 100."],
    ["Darajalar", "Tomoshabin, Yordamchi, Operator, Montajchi, Rejissyor, Prodyuser."],
    ["Haftalik ritm", "Kunlik emas, haftalik: haftada 2 ta vazifa ritmni saqlaydi. Ishlaydigan odam uchun shu adolatli."],
    ["Nishonlar", "12 ta: har oy loyihasi uchun bittadan va odatlar uchun 6 ta."],
    ["Guruh", "O'rin talashish yo'q. Kim qaysi darsda ekani ko'rinadi, orqada qolgan uyaltirilmaydi."],
  ],
  tools: [
    ["1-2", "Claude, Google Drive", "Bepul tarifdan boshlasa bo'ladi. Limit tez tugasa, Claude Pro oyiga 20 dollar."],
    ["3", "Telefon, CapCut, petlichka mikrofon", "Mikrofonni 3-4 kishi navbat bilan ishlatsa ham bo'ladi."],
    ["4", "Google Flow yoki Gemini, Adobe Express, ElevenLabs", "Avval bepul limit. O'zbekcha talaffuzni oldindan sinab ko'ring."],
    ["5", "Google Flow yoki Kling, CapCut", "Eng ko'p xarajat shu oyda. Har o'quvchiga kredit byudjeti belgilanadi."],
    ["6", "Yuqoridagilarning hammasi", "Yangi vosita shart emas."],
  ],
  rules: [
    "Claude va Google Flow 18 yoshdan boshlab ishlatiladi. Guruhga 18 yoshga to'lmaganlar kirsa, bu vositalarni o'qituvchi o'zi ko'rsatadi.",
    "Haqiqiy odamning yuzi yoki ovozi faqat uning roziligi bilan ishlatiladi.",
    "Soxta mijoz fikri, soxta hujjat va soxta natija taqiqlanadi.",
    "Har oy boshida o'qituvchi o'sha oy vositalarining narxi va ishlashini tekshiradi. Vosita yopilsa, faqat nomi almashadi, dars mazmuni qoladi.",
    "24 o'quv haftasi 6 oyga 2 hafta zaxira bilan sig'adi: bayram va orqada qolganlar uchun.",
  ],
});
