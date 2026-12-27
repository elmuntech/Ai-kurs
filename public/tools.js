// Vositalar va obunalar. Narxlar: AQSH uchun oylik narx, 2026-12-27 da tekshirilgan. Har guruh oldidan yangilang.
import { deep } from "./curriculum.js";
export const PRICE_DATE = "27.12.2026";
// from: qaysi darsda kerak. pays: kurs davomida necha marta to'lanadi.
export const TOOLS = deep([
  { id: "claude", name: "Claude Pro", price: 20, from: 13, pays: 2, use: "Prompt, ssenariy, skill, tahlil", free: "Loyiha, artefakt va skill bepul tarifda ham ishlaydi. Faqat limit yetmay qolsa oling.", stop: "Kursdan keyin ham asosiy ish quroli.", url: "https://claude.com/pricing" },
  { id: "google", name: "Google AI Pro", price: 19.99, from: 19, pays: 2, use: "Veo video va Nano Banana rasm, ikkalasi bitta obunada", free: "16-18-darslar bepul limitda. Flow'da har kuni 50 bepul kredit bor.", stop: "Film tugagach, ish bo'lmasa to'xtating.", url: "https://one.google.com/about/google-ai-plans/" },
  { id: "eleven", name: "ElevenLabs Starter", price: 6, from: 22, pays: 2, use: "Ovoz, musiqa, effekt", free: "Vazifalar uchun bepul kredit yetishi mumkin, lekin unda tijorat huquqi yo'q.", stop: "Film ovozi tayyor bo'lgach to'xtating.", url: "https://elevenlabs.io/pricing" },
  { id: "higgs", name: "Higgsfield Starter", price: 19, from: 25, pays: 1, use: "Kling, Seedance va boshqa modellar, kamera harakatlari", free: "Kerak bo'lgan haftadan oldin olmang.", stop: "Faqat 1 oy. Olgan kuningiz avtomatik uzaytirishni o'chiring.", url: "https://higgsfield.ai/pricing" },
  { id: "capcut", name: "CapCut", price: 0, from: 23, pays: 0, use: "Montaj va subtitr", free: "Bepul versiya kurs uchun yetadi.", stop: "Pro faqat mijoz ishi talab qilsa.", url: "https://www.capcut.com" },
  { id: "make", name: "Make va Telegram bot", price: 0, from: 28, pays: 0, use: "Mijozga avtomatik javob berish", free: "Bepul tarifda oyiga 1 000 kredit va 2 ta faol ssenariy.", stop: "Bepul qoladi.", url: "https://www.make.com/en/pricing" },
]);
export const SKIP = deep([
  ["Kling, Seedance", "Higgsfield ichida bor."], ["Midjourney", "Nano Banana Google obunasiga kiradi."],
  ["Suno", "Musiqani ElevenLabs'da yaratamiz."], ["HeyGen", "Avatar kerak bo'lsa, avval bepul tarifida sinang."], ["Yillik tariflar", "Vositalar tez o'zgaradi, faqat oylik oling."],
]);
export const TOTAL_COST = TOOLS.reduce((s, t) => s + t.price * t.pays, 0);
