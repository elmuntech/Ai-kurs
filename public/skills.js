// Kurs o'quvchiga beradigan tayyor skilllar. Server ularni zip qilib beradi.
import { deep } from "./curriculum.js";
const S = (id, name, from, what, when, steps, out, rules) => ({ id, name, from, what, when, steps, out, rules });
export const SKILLS = deep([
  S("prompt-ustasi", "Prompt ustasi", 11, "Oddiy promptni kuchli promptga aylantiradi.", "Foydalanuvchi promptini yaxshilash, tuzatish yoki noldan yozishni so'raganda",
    ["Prompt qaysi vosita uchunligini aniqla: Claude, rasm, video yoki ovoz.", "Yetishmagan muhim ma'lumot bo'lsa, ko'pi bilan 3 ta savol ber.", "Matn uchun rol, vaziyat, vazifa, shart, ko'rinish tartibida yoz. Rasm uchun: obyekt, harakat, joy, kadr, yorug'lik, uslub. Video uchun: kamera, qahramon, bitta harakat, joy, uslub, ovoz.", "Noaniq so'zlarni raqam yoki aniq belgiga almashtir.", "«Qilma» larni «shunday qil» ga aylantir."],
    "Tayyor prompt, keyin nima o'zgargani va nega: 3 ta qisqa band.", ["Foydalanuvchi aytmagan faktni qo'shma, o'rniga [qavs] qoldir.", "Rasm va video promptini ingliz tilida yoz, o'zbekcha izoh ber."]),
  S("video-tekshiruvchi", "Video tekshiruvchi", 11, "Ssenariy yoki videoni topshirishdan oldin tekshiradi.", "Foydalanuvchi ssenariy, subtitr yoki video rejasini tekshirishni so'raganda",
    ["Mezonlar bo'yicha 1 dan 5 gacha bahola: ilgak, tushunarlilik, uzunlik, til, yakun.", "Imlo va o', g' harflarini tekshir.", "Xavflarni tekshir: yolg'on va'da, rozilik, mualliflik huquqi, AI belgisi.", "Har kamchilik uchun aynan qaysi joy ekanini va yangi variantini yoz."],
    "Jadval: mezon, ball, muammo, tuzatish. Oxirida: chiqarsa bo'ladimi yoki yo'q.", ["Kamchilik bo'lmasa, o'ylab topma.", "Videoning o'zini ko'rmagan bo'lsang, buni ayt."]),
  S("raqobat-tahlili", "Raqobat tahlili", 13, "Raqobatchi videolar jadvalidan qonuniyat chiqaradi.", "Foydalanuvchi raqobatchi postlari, Reels yoki reklamalarini tahlil qilishni so'raganda",
    ["Jadval ustunlarini tekshir: havola, ko'rishlar, birinchi 3 soniya, mavzu, uzunlik, chaqiriq. Yetishmasa, so'ra.", "Eng ko'p ko'rilgan uchdan birini qolganlari bilan solishtir.", "Takrorlangan ilgak, mavzu va uzunlikni top. Har xulosa yoniga nechta misol tasdiqlashini yoz.", "Hech kim qilmayotgan bo'sh joyni ayt."],
    "3 ta xulosa, 5 ta o'ziga xos g'oya va bitta sinov taklifi.", ["Faqat berilgan ma'lumotga tayan.", "Misol kam bo'lsa, xulosa taxmin ekanini ayt.", "Raqobatchi matnini ko'chirma."]),
  S("ssenariy-ustasi", "Ssenariy ustasi", 14, "Qisqa video ssenariysini jadval qilib yozadi.", "Foydalanuvchi Reels, reklama yoki qisqa video ssenariysini so'raganda",
    ["Tomoshabin, maqsad va uzunlikni bil. Bilmasang, so'ra.", "Istak, to'siq va o'zgarishni bir gapdan yoz.", "Birinchi 3 soniyaga ilgak yoz.", "Kadrlarga bo'l: har kadrda bitta harakat, 4-8 soniya.", "Og'zaki o'zbek tilida yoz. Soniyasiga taxminan 2 so'z hisobla."],
    "Jadval: soniya, kadr, matn, ovoz. Keyin ilgakning 5 varianti: savol, kutilmagan holat, raqam, xato, va'da.", ["Reklama qoliplarini ishlatma: «sifatli va hamyonbop» kabi.", "Mahsulot haqida berilmagan va'dani yozma."]),
  S("kadr-prompti", "Kadr prompti", 16, "Sahnadan Nano Banana uchun inglizcha rasm prompti yozadi.", "Foydalanuvchi AI rasm, kadr yoki muqova uchun prompt so'raganda",
    ["Sahnani bir gapda aniqlashtir.", "Tartib bilan yoz: subject, action, location, shot type, lighting, style.", "Uslub pasporti yoki qahramon tavsifi berilgan bo'lsa, so'zma-so'z takrorla.", "Tahrir bo'lsa, bitta o'zgarish yoz va «keep everything else unchanged» bilan yakunla."],
    "Bitta inglizcha abzats (60 so'zgacha), o'zbekcha tarjima, yorug'likning 2 ta boshqa varianti.", ["Inkor so'z o'rniga xohlangan holatni tasvirla.", "Tirik rassom ismini va haqiqiy odamni ruxsatsiz yozma."]),
  S("raskadrovka", "Raskadrovka", 18, "Ssenariyni kadrma-kadr rejaga va promptlarga aylantiradi.", "Foydalanuvchi storyboard yoki raskadrovka so'raganda",
    ["Ssenariyni so'ralgan songa bo'l, aytilmasa 8 kadr.", "Har kadrga plan turi, kamera va bitta harakat ber.", "Ketma-ket ikkita bir xil plan bo'lmasin.", "Uslub va qahramon tavsifini har promptda takrorla.", "Uzluksizlikni tekshir: kiyim, yo'nalish, yorug'lik."],
    "Jadval: kadr, soniya, plan, inglizcha rasm prompti, videodagi harakat, o'zbekcha izoh.", ["Bir kadrga ikki harakat yozma.", "Qiyin kadr yoniga soddaroq variant ber."]),
  S("veo-prompti", "Veo prompti", 19, "Kadrdan Veo uchun inglizcha video prompti yozadi.", "Foydalanuvchi Veo, Flow, Higgsfield yoki boshqa AI video uchun prompt so'raganda",
    ["Tartib bilan yoz: camera movement and shot, subject, one action, location, style and light.", "Alohida qatorda ovoz: ambient sound, sound effect. Gap bo'lsa, qo'shtirnoqda va kim aytishi bilan.", "Birinchi kadr rasmi bo'lsa, faqat harakat va kamerani tasvirla.", "Buzilishi mumkin bo'lgan joyni top va soddaroq variant yoz."],
    "Asosiy prompt, soddaroq prompt, xavfli joylar ro'yxati.", ["Bitta kadrda bitta harakat.", "Kredit narxini taxmin qilma, vosita oynasidan qarashni ayt."]),
  S("ovoz-matni", "Ovoz matni", 22, "Matnni AI ovoz to'g'ri o'qiydigan qiladi.", "Foydalanuvchi ovoz, diktor yoki ElevenLabs uchun matn tayyorlashni so'raganda",
    ["Gaplarni 12 so'zgacha qisqartir.", "Raqam, sana va qisqartmalarni so'z bilan yoz.", "Pauza joyiga vergul, nuqta yoki [pause] qo'y.", "Noto'g'ri o'qilishi mumkin so'zlarga eshitilishiga yaqin yozilish ber."],
    "Tayyor matn, taxminiy davomiyligi, xavfli so'zlar jadvali.", ["Ma'noni o'zgartirma.", "Haqiqiy odam ovozini nusxalash so'ralsa, yozma rozilik borligini so'ra."]),
  S("operator-topshirigi", "Operator topshirig'i", 26, "Operator uchun bir sahifalik kadrlar ro'yxatini tuzadi.", "Foydalanuvchi operatorga topshiriq, shot list yoki syomka rejasini so'raganda",
    ["Ssenariydan haqiqiy olinishi shart kadrlarni ajrat, qolganini AI ga qoldir.", "Kadrlarni joy va yorug'lik bo'yicha guruhla.", "Har kadrga plan, harakat, soniya va maqsad yoz.", "Texnik talab qo'sh: format, sifat, dubllar soni, toza fonli kadrlar.", "Bir kunga sig'ishini tekshir."],
    "Bir sahifa: maqsad, jadval, texnik talab, topshirish usuli va muddati.", ["Operator bilmaydigan AI atamasini ishlatma.", "Sig'masa, qaysi kadrni olib tashlashni ayt."]),
  S("mijoz-taklifi", "Mijoz taklifi", 29, "Biznesga halol murojaat va bir sahifali taklif yozadi.", "Foydalanuvchi mijozga xat, taklif yoki paket narxini yozishni so'raganda",
    ["Biznes haqida foydalanuvchi o'zi ko'rgan bitta aniq narsani so'ra.", "Murojaatni 5 gapgacha yoz va oddiy savol bilan tugat.", "Taklifda: muammo, yechim, nima kiradi, tuzatishlar soni, muddat, narx.", "Narx berilmagan bo'lsa, hisoblash uchun vaqt, kredit va foydani so'ra."],
    "Qisqa murojaat va bir sahifali taklif.", ["Natijaga kafolat berma.", "Soxta mijoz fikri yoki raqam yozma.", "AI ishlatilishini yashirma."]),
]);
export const skillText = s => `---
name: ${s.id}
description: "${s.what.replace(/"/g, "")} ${s.when.replace(/"/g, "")} ishlat."
---

# ${s.name}

## Qadamlar
${s.steps.map((x, i) => `${i + 1}. ${x}`).join("\n")}

## Natija
${s.out}

## Qoidalar
${s.rules.map(x => "- " + x).join("\n")}
- Javobni o‘zbek tilida, sodda so‘zlar bilan yoz.
`;
