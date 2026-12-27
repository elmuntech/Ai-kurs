// Umumiy baza manzili (Supabase Edge Function). Bo'sh bo'lsa, sahifalar namuna rejimida ishlaydi.
// Bu maxfiy narsa emas: ichkariga faqat kod yoki parol bilan kiriladi.
export const CLOUD = "";

// Kabinetlarga kirish. Parolning o'zi emas, xeshi turadi (PBKDF2, 600 000 takror). Yangilash: npm run parol
// Diqqat: sayt ochiq repozitoriyda, bu eshik oddiy mehmonni to'xtatadi, lekin fayllarni maxfiy qilmaydi.
export const GATE = {
  teacher: { salt: "75a3b2e90b0c2853506db44fa2ba7752", hash: "32677f07881d148129f3a27883249d32a1c076ecad2c718cf569cafdcd0015f4" },
  student: { salt: "4594d7a85dd039bedb2d740bc467b60d", hash: "83900b32cf2660f5a5da01d67a3e705d85624ea3f4c74360564da515d3b111f5" },
};
