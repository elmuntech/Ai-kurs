// Metodika: o'qituvchi sahifasi va docs/REJA.md shu yerdan yasaladi.
import { deep } from "./curriculum.js";
export const METHOD = deep({
  who: "Kompyuterni oddiy darajada ishlatadigan, AI bilan ishlamagan, AI video orqali karyera qurmoqchi bo'lgan 1-2 kishi. Kod ham, kamera bilan syomka ham o'rgatilmaydi.",
  result: "3 oydan keyin o'quvchi istalgan AI vositaga aniq prompt yozadi, rasm, video, ovoz va montajni o'zi qiladi, portfoliosida 5 ta ish, 1 ta qisqa film va narxi hisoblangan 3 ta paketi bo'ladi.",
  principles: [
    ["Prompt kursning umurtqasi", "2 va 3-bosqich to'liq promptga bag'ishlangan. Keyin har vosita shu qoidalarning yangi qo'llanishi bo'ladi."],
    ["Yuklanmagan ish bajarilmagan ish", "Fayl yoki havola yuklanmasa, keyingi dars ochilmaydi. Boss qabul qilinmasa, keyingi bosqich ochilmaydi."],
    ["Avval bepul, keyin pullik", "Obuna faqat kerak bo'lgan darsda olinadi. Undan oldin platforma «hali olmang» deydi."],
    ["Biz qurol beramiz", "10 ta tayyor skill, prompt konstruktori va har darsda tayyor prompt. O'quvchi noldan qidirmaydi."],
    ["Har bosqich oldingisining ustiga quriladi", "Ssenariy raskadrovkaga, raskadrovka sahnaga, sahna tayyor Reels'ga, tajriba filmga aylanadi."],
    ["Syomkani operator qiladi", "O'quvchi operatorga aniq topshiriq yozishni va uning materialini AI bilan boyitishni o'rganadi."],
  ],
  lesson: [["Oldingi ishni birga ko'rish", 10], ["Yangi tushuncha, o'xshatish bilan", 10], ["O'qituvchi bilan birga bajarish", 25], ["O'quvchi o'zi qiladi", 35], ["Ishni yuklash va xulosa", 10]],
  grading: [
    ["1 yulduz", "Mezonlarning asosiy qismi bajarilgan"],
    ["2 yulduz", "Hamma mezon bajarilgan"],
    ["3 yulduz", "Hamma mezon bajarilgan va o'quvchi o'zidan nimadir qo'shgan"],
    ["Qaytarildi", "Mezon yetishmaydi. Aniq bitta-ikkita tuzatish yoziladi, ball kamaymaydi"],
  ],
  game: [
    ["Darvoza", "Ish yuklanishi bilan keyingi dars ochiladi. Bosqichning 3-darsi boss: uni o'qituvchi qabul qilishi kerak."],
    ["XP", "Amaliyot 20, testdagi har to'g'ri javob 10, qabul qilingan ish 40, har yulduz 10, boss yana 100."],
    ["Darajalar", "Boshlovchi, Prompt shogirdi, Prompt ustasi, Kadr ustasi, AI rejissyor, AI prodyuser."],
    ["Sovg'a: skill kartalari", "10 ta tayyor skill kerakli darsda ochiladi. Bu bezak emas, o'quvchi ishida ishlatadigan haqiqiy qurol."],
    ["Haftalik va'da", "O'quvchi haftasiga 2, 3 yoki 4 dars va'da qiladi. Ritm uchun haftada bitta ish yetadi."],
    ["Zaxira hafta", "2 ta bo'sh hafta ritmni uzmaydi. Kasallik yoki safar uchun."],
    ["Nishonlar", "16 ta: har boss uchun bittadan va odatlar uchun 6 ta."],
  ],
  rules: [
    "Boss ishini 24 soat ichida tekshiring: o'quvchi shu javobni kutib turadi.",
    "Claude va Google Flow'dan foydalanish uchun 18 yosh to'lgan bo'lishi kerak.",
    "Haqiqiy odamning yuzi yoki ovozi faqat yozma roziligi bilan ishlatiladi.",
    "Soxta mijoz fikri, soxta natija va kafolat taqiqlanadi. AI ishlatilgani ochiq aytiladi.",
    "Yangi o'quvchi boshlashidan oldin obuna narxlarini tekshirib, public/tools.js ni yangilang.",
    "Operator kuni 50-100 dollar. U kurs xarajatiga kirmaydi: haqiqiy buyurtmada mijoz narxiga qo'shiladi.",
  ],
});
