// Prompt qoidalari va konstruktor. Asos: Anthropic, Google (Veo, Nano Banana) va ElevenLabs rasmiy qo'llanmalari.
import { deep } from "./curriculum.js";
export const RULES = deep([
  ["Aniq ayting", "Yangi xodimga bergandek yozing. Tushunmaydigan joyi qolmasin.", "Menga video g'oya ber", "Samarqanddagi gul do'koni uchun 20 soniyalik 5 ta Reels g'oyasi ber", 4],
  ["Sababini qo'shing", "Sababni bilsa, siz aytmagan holatda ham to'g'ri tanlaydi.", "Qisqa yoz", "30 so'zgacha yoz, chunki uni 12 soniyada ovoz chiqarib o'qiymiz", 4],
  ["Rol bering", "Kim bo'lib gapirsa, shuning ko'zi bilan qaraydi.", "Matnni ko'rib ber", "Sen 10 yillik reklama muharririsan. Matnning eng zaif gapini top", 4],
  ["Shaklini ayting", "Jadval, ro'yxat yoki 3 ta gap. O'zi taxmin qilmasin.", "G'oyalarni yoz", "Jadval qil: g'oya, ilgak, kadrlar soni", 4],
  ["Namuna ko'rsating", "3-5 ta har xil namuna uslubni tushuntirishdan kuchliroq.", "Kulgili yoz", "Mana 3 ta yoqqan matnim. Uslubini ushlab, yangisini yoz", 5],
  ["Nima qilishni ayting", "«Qilma» o'rniga xohlagan natijangizni tasvirlang.", "Rasmiy yozma", "Do'stingga gapirayotgandek, 10 so'zgacha gaplar bilan yoz", 5],
  ["Bo'laklarni ajrating", "Namuna, matn va buyruqni yorliq bilan ajrating.", "Matn va topshiriq aralash bitta abzatsda", "<matn>...</matn> <vazifa>...</vazifa>", 5],
  ["Bittadan o'zgartiring", "Shunda nima ta'sir qilganini bilasiz.", "Rang, joy, kamera va kiyimni birga almashtirish", "Faqat yorug'likni almashtir, qolgani o'zgarmasin", 6],
  ["Zanjirga bo'ling", "Katta ishni qadamlab qildiring, har qadamda to'xtating.", "Menga film qilib ber", "Avval 10 ta g'oya. Men tanlagach, reja yozamiz", 7],
  ["Savol so'ratib oling", "Yetishmagan ma'lumotni o'ylab topmasin.", "Biznesimga reja tuz", "Reja tuzishdan oldin menga 5 ta savol ber", 7],
  ["Bilmasang, ayt", "Taxmin bilan faktni ajratib berishini so'rang.", "Bozor hajmi qancha?", "Manba bilan yoz. Topmasang «topilmadi» de, taxmin qilma", 8],
  ["Mezon bilan tekshirting", "«Yaxshimi?» emas, ro'yxat bo'yicha baholating.", "Yaxshi chiqdimi?", "5 mezonda 1-5 ball qo'y va eng past joyini tuzat", 8],
]);
// Konstruktor: maydonlar [nom, misol]
export const FORMULAS = deep([
  { id: "matn", name: "Matn", tool: "Claude", from: 4, lead: "", fields: [["Rol", "qisqa videolar rejissyorisan"], ["Vaziyat", "Samarqanddagi oilaviy kafe, mijozlari talabalar"], ["Vazifa", "Reels uchun 5 ta g'oya ber"], ["Shart", "20 soniyagacha, AI bilan yaratsa bo'ladigan"], ["Ko'rinish", "jadval: g'oya, ilgak, kadrlar"]] },
  { id: "rasm", name: "Rasm", tool: "Nano Banana", from: 16, lead: "Shu ma'lumotlardan ingliz tilida bitta rasm prompti yoz, 60 so'zgacha. Xohlagan narsamni tasvirla, inkor so'z ishlatma.", fields: [["Kim yoki nima", "sariq sharfli yosh kulol"], ["Harakat", "loydan ko'za yasayapti"], ["Joy", "eski Rishton ustaxonasi"], ["Kadr", "yirik plan, 50 mm linza"], ["Yorug'lik", "derazadan yon tomonlama tong nuri"], ["Uslub", "iliq rangli kino kadri"]] },
  { id: "tahrir", name: "Rasm tahriri", tool: "Nano Banana", from: 16, lead: "Shu tahrirni ingliz tilida bitta aniq buyruq qilib yoz.", fields: [["Nimani o'zgartiraman", "stoldagi qizil piyola"], ["Nimaga", "ko'k naqshli piyola"], ["Nima o'zgarmasin", "yuz, yorug'lik, fon va kamera burchagi"]] },
  { id: "video", name: "Video", tool: "Veo, Higgsfield", from: 19, lead: "Shu ma'lumotlardan ingliz tilida bitta 8 soniyalik video prompti yoz. Faqat bitta harakat bo'lsin. Ovozni alohida qatorda yoz.", fields: [["Kamera", "sekin yaqinlashadi, o'rta plan"], ["Qahramon", "sariq sharfli yosh kulol"], ["Bitta harakat", "ko'zani ko'tarib, nurga tutadi"], ["Joy", "eski Rishton ustaxonasi, tong"], ["Uslub", "iliq rangli kino kadri"], ["Ovoz", "qushlar sayrashi, loyning mayin tovushi"]] },
  { id: "ovoz", name: "Ovoz", tool: "ElevenLabs", from: 22, lead: "Matnni AI ovoz o'qishi uchun tayyorla: gaplar 12 so'zgacha, raqamlar so'z bilan, pauza joyida [pause].", fields: [["Kim gapiradi", "35 yoshlardagi xotirjam ayol"], ["Kayfiyat", "iliq, ishonchli"], ["Tezlik", "sekin, muhim gapdan oldin pauza"], ["Matn", "Bu ko'za 3 avlodni ko'rgan."]] },
]);
export const compose = (f, v) => (f.lead ? f.lead + "\n\n" : "") + f.fields.map(([n], i) => `${n}: ${v[i] || ""}`.trim()).join("\n");
