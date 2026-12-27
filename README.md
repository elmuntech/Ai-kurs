# AI video kursi

Noldan AI video mutaxassisligigacha: 3 oy, 10 bosqich, 30 ta dars. O‘quvchi darsni tugatib, ishini yuklamaguncha keyingi dars ochilmaydi.

| | Havola |
|---|---|
| **Bosh sahifa** | https://elmuntech.github.io/Ai-kurs/ |
| **O‘quvchi kabineti** (login va parol) | https://elmuntech.github.io/Ai-kurs/oquvchi/ |
| **O‘qituvchi kabineti** (maxsus parol) | https://elmuntech.github.io/Ai-kurs/oqituvchi/ |

![O‘quvchi bosh sahifasi](docs/rasm/oquvchi.jpg)

| Dars ichi | O‘qituvchi tomoni |
|---|---|
| ![1-dars sahifasi](docs/rasm/dars.jpg) | ![O‘qituvchi bosh sahifasi](docs/rasm/oqituvchi.jpg) |

## Bitta dars qanday o‘tadi

1. **Dars**: uchta tushuntirish, har biri misol bilan.
2. **Amaliyot**: qadamma-qadam, qaysi tugma bosilishigacha.
3. **Test**: qisqa savollar.
4. **Vazifa**: o‘quvchi ishini yuklaydi va keyingi dars ochiladi. Har uchinchi dars boss: uni o‘qituvchi qabul qilishi kerak.

## 10 bosqich

| Bosqich | Darslar | Bosqich maqsadi |
|---|---|---|
| 1. Start | 1-3 | Ish joyini tartibga solish va Claude bilan bemalol gaplashish. |
| 2. Prompt asoslari | 4-6 | Nima xohlayotganingizni AI ga aniq aytish. |
| 3. Prompt ustasi | 7-9 | Katta ishni bo‘laklab qildirish va natijani tekshirish. |
| 4. Claude studiyasi | 10-12 | Loyiha, konnektor, artefakt va skill bilan o‘z ish tizimini qurish. |
| 5. Bozor va ssenariy | 13-15 | Raqobatchilarni o‘rganib, odam to‘xtaydigan ssenariy yozish. |
| 6. AI rasm | 16-18 | So‘z bilan kadr yaratish, uslub va qahramonni bir xil saqlash. |
| 7. AI video: Veo | 19-21 | Kadrni jonlantirish va kadrlarni bir-biriga ulash. |
| 8. Ovoz va montaj | 22-24 | Tirik ovoz, ritm va subtitr bilan tayyor Reels yig‘ish. |
| 9. Video turlari | 25-27 | Buyurtmachilar so‘raydigan turli videolarni qila olish. |
| 10. Kino va karyera | 28-30 | O‘z filmi, mijozga javob beradigan boti va birinchi takliflari bilan bozorga chiqish. |

## Fayllar

- To‘liq reja va obuna xarajati: [docs/REJA.md](docs/REJA.md)
- 30 ta darsning to‘liq matni bitta kitobda: [docs/DARSLAR.md](docs/DARSLAR.md)
- Dars tuzilishi, vazifa, test: `public/curriculum.js`; tushuntirish va qadam izohlari: `public/matn1.js` (1-12), `matn2.js` (13-21), `matn3.js` (22-30)
- Prompt qoidalari va konstruktor: `public/prompts.js`
- Tayyor Claude skilllari: `public/skills.js`
- Obunalar va narxlar: `public/tools.js`
- Metodika: `public/method.js`

## Ishga tushirish

Node.js 22.13 yoki yangisi kerak. Boshqa hech narsa o‘rnatilmaydi.

```bash
TEACHER_PASSWORD='kamida-10-belgi' npm start
```

Manzil: http://localhost:3000. «Men o‘qituvchiman» orqali parol bilan kiring, o‘quvchi qo‘shing va chiqqan kodni unga yuboring.
Parol berilmasa, birinchi ishga tushishda tasodifiy parol yaratilib, terminalda bir marta ko‘rsatiladi.

| O‘zgaruvchi | Ma’nosi |
|---|---|
| `TEACHER_PASSWORD` | O‘qituvchi paroli |
| `PORT` | Port, odatda 3000 |
| `DB_PATH` | Baza fayli, odatda `data/kurs.db` |
| `FILES_DIR` | O‘quvchi yuklagan fayllar, odatda `data/files` |
| `MAX_UPLOAD_MB` | Bitta fayl chegarasi, odatda 300 |
| `QUOTA_GB` | Bitta o‘quvchiga joy, odatda 5 |
| `TRUST_PROXY=1` | Server nginx yoki Caddy ortida tursa |
| `INSECURE_COOKIE=1` | Faqat HTTPS bo‘lmagan mahalliy sinov uchun |

Internetga chiqarganda HTTPS majburiy, aks holda kirish ishlamaydi. Nginx ortida `client_max_body_size` ni ham 300 MB qiling.
`data/` papkasidan (baza va fayllar) muntazam nusxa oling. Topshirishdan oldin olib tashlangan fayllar serverdan o‘chiriladi.

## GitHub Pages

Settings, Pages bo‘limida «Deploy from a branch», branch va `/ (root)` papkasi tanlanadi.

### Kirish

Parollar repozitoriyda yo‘q, `public/config.js` da faqat ularning xeshi turadi. Yangi parol: `npm run parol`, keyin `config.js` ni GitHub’ga yuklang. Parol faqat terminalda ko‘rinadi.

Bu sinov rejimi: natijalar kirilgan brauzerda saqlanadi, boshqa qurilmaga o‘tmaydi. Repozitoriy ochiq bo‘lgani uchun dars matnlari va test javoblari maxfiy emas.

## Keyingi qadam: umumiy baza (Supabase, hali ulanmagan)

GitHub Pages’da server yo‘q, shuning uchun o‘quvchilar, natijalar va fayllar Supabase’da saqlanadi. `public/config.js` dagi `CLOUD` bo‘sh bo‘lsa, `/oquvchi/` va `/oqituvchi/` namuna rejimida ishlaydi.

- `supabase/kurs.src.js`: server qismi. Darslarning ochilishi shu yerda `public/engine.js` bilan tekshiriladi.
- `npm run bulut`: uni bitta faylga yig‘adi, `supabase/functions/kurs/index.js`. Dars, test yoki qoida o‘zgarsa, qayta yig‘ib, Supabase’ga qayta joylang.
- Function sozlamasi: nomi `kurs`, «Verify JWT» o‘chirilgan, chunki kirishni funksiyaning o‘zi tekshiradi.
- Maxfiy qiymat: `SETUP_CODE`, kamida 8 belgi. O‘qituvchi birinchi kirishda shu kod bilan o‘z parolini qo‘yadi, keyin kod ishlamaydi. Parol unutilsa, `SETUP_CODE` ni almashtiring.
- Jadval va fayl ombori birinchi so‘rovda o‘zi yaratiladi.
- Bepul tarif chegarasi: bitta fayl 50 MB, jami 1 GB. Bir hafta hech kim kirmasa, loyiha to‘xtaydi va uni Supabase sahifasida qayta yoqish kerak.

Kodlarni, `SETUP_CODE` ni va Supabase kalitlarini repozitoriyga yozmang.

## Demo

`public/` papkasi oddiy statik sayt sifatida ochilsa, namuna ma’lumotli demo ishlaydi. Natijalar faqat shu brauzerda saqlanadi, yuklangan fayllar ham shu brauzerda qoladi va hech qayerga yuborilmaydi.

## Tuzilishi

- `public/engine.js`: ochilish tartibi, XP, daraja, nishon va ruxsatlar. Server ham, demo ham shuni ishlatadi.
- `server.js`: Supabase’siz, o‘z serveringizda ishlatish uchun. Kirish, sessiya, fayl yuklash, skill zip va SQLite baza.
- `public/app.js`, `styles.css`, `art.js`: interfeys.
- `npm test`: qoidalar va server testlari.
- `npm run reja`: dars matni o‘zgargach, `docs/REJA.md` va `docs/DARSLAR.md` ni yangilaydi.
