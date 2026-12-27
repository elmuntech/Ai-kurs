# AI videografiya kursi

6 oylik kurs platformasi: 24 hafta, 72 dars. O‘quvchi darslarni tartib bilan o‘tadi va vazifa topshiradi, o‘qituvchi tekshiradi.

- To‘liq o‘quv reja: [docs/REJA.md](docs/REJA.md)
- Dars matnlari: `public/curriculum.js`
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
| `DB_PATH` | Baza fayli, odatda `data/kurs.db`. Undan muntazam nusxa oling |
| `TRUST_PROXY=1` | Server nginx yoki Caddy ortida tursa |
| `INSECURE_COOKIE=1` | Faqat HTTPS bo‘lmagan mahalliy sinov uchun |

Internetga chiqarganda HTTPS majburiy, aks holda kirish ishlamaydi.

## Demo

`public/` papkasi oddiy statik sayt sifatida ochilsa, namuna ma’lumotli demo ishlaydi. Unda hamma narsa faqat shu brauzerda saqlanadi.

## Tuzilishi

- `public/engine.js`: ochilish tartibi, XP, daraja, nishon va ruxsatlar. Server ham, demo ham shuni ishlatadi.
- `server.js`: kirish, sessiya va SQLite baza.
- `public/app.js`, `styles.css`, `art.js`: interfeys.
- `npm test`: qoidalar va server testlari.
- `npm run reja`: dars matni o‘zgargach, `docs/REJA.md` ni yangilaydi.
