# AI video kursi

3 oylik kurs platformasi: 10 bosqich, 30 dars. 1-2 kishini noldan AI video mutaxassisligiga olib chiqadi. O‘quvchi ishini yuklamasa, keyingi dars ochilmaydi.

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

Settings, Pages bo‘limida «Deploy from a branch», branch va `/ (root)` papkasi tanlanadi. Manzillar:

- Bosh sahifa: `https://elmuntech.github.io/Ai-kurs/`
- O‘quvchi tomoni: `https://elmuntech.github.io/Ai-kurs/oquvchi/`
- O‘qituvchi tomoni: `https://elmuntech.github.io/Ai-kurs/oqituvchi/`

Pages’da server yo‘q, shuning uchun u yerda faqat namuna ishlaydi: ikkala tomon bitta brauzerda bir-birini ko‘radi, boshqa qurilmada ko‘rmaydi. Haqiqiy o‘quvchi bilan ishlash uchun `server.js` kerak.

## Demo

`public/` papkasi oddiy statik sayt sifatida ochilsa, namuna ma’lumotli demo ishlaydi. Natijalar faqat shu brauzerda saqlanadi, yuklangan fayllar ham shu brauzerda qoladi va hech qayerga yuborilmaydi.

## Tuzilishi

- `public/engine.js`: ochilish tartibi, XP, daraja, nishon va ruxsatlar. Server ham, demo ham shuni ishlatadi.
- `server.js`: kirish, sessiya, fayl yuklash, skill zip va SQLite baza.
- `public/app.js`, `styles.css`, `art.js`: interfeys.
- `npm test`: qoidalar va server testlari.
- `npm run reja`: dars matni o‘zgargach, `docs/REJA.md` va `docs/DARSLAR.md` ni yangilaydi.
