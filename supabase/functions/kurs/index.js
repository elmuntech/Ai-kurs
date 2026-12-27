// supabase/kurs.src.js
import postgres from "npm:postgres@3.4.7";
import { randomBytes, randomInt, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";

// public/matn1.js
var matn1_default = {
  1: {
    min: 60,
    result: "Kompyuteringizda va Google Drive'da 5 ta papka, himoyalangan akkaunt va havolasi ishlaydigan bitta fayl.",
    need: "Kompyuter, telefon va Google akkaunt.",
    teach: [
      ["Nega papkadan boshlaymiz", "Bitta 30 soniyalik video uchun 8 ta rasm, 15 ta video parcha, 3 ta ovoz va 4 ta montaj varianti yig'iladi. Uchta loyihadan keyin bu yuzdan ortiq fayl. Papka turiga qarab bo'linsa, har narsaning o'z uyi bo'ladi va kerakli fayl 10 soniyada topiladi. Fayl nomiga esa sana, mavzu va versiya yoziladi.", "Yomon: video1(2)final.mp4. Yaxshi: 2027-01-kofe-reklama-v2.mp4. Ikkinchisini bir yildan keyin ham taniysiz."],
      ["Akkaunt himoyasi", "Google akkauntingiz bitta kalit: pochta, Drive, Gemini va Veo hammasi shu yerda. Kimdir kirib olsa, ishingiz ham, obunangiz ham ketadi. Ikki bosqichli himoya yoqilsa, parolni bilgan odam ham telefoningizsiz kira olmaydi. Parol kamida 12 belgi bo'lsin va boshqa joyda ishlatilmagan bo'lsin.", "Esda qoladigan parol: to'rtta bog'liq bo'lmagan so'z va raqam. Aynan internetdagi namunani emas, o'zingiz o'ylab topganingizni qo'ying."],
      ["Drive va havola", "Google Drive internetdagi papka. Kompyuter buzilsa ham fayl qoladi. Katta videoni Telegramda yubormay, havolasini berasiz. Havola ikki xil bo'ladi: yopiq, ya'ni faqat siz ochasiz, va ochiq, ya'ni havolasi bor har kim ko'radi.", "O'qituvchiga yuborgan havolangiz «ruxsat so'rang» deb chiqsa, demak u yopiq qolgan."]
    ],
    how: [
      "Ish stolida bo'sh joyga o'ng tugmani bosing, Yangi, keyin Papka. Nomini AI-kurs qiling va ichiga kirib, yana 5 ta papka oching. Nomlarini raqami bilan yozing, shunda tartib bilan turadi.",
      "myaccount.google.com ni oching, Xavfsizlik (Security) bo'limiga kiring. Parol va «2 bosqichli tekshiruv» (2-Step Verification) shu yerda. Telefon raqamingizni qo'shing va kelgan kodni kiriting. Tugagach, yozuv «yoqilgan» bo'ladi.",
      "drive.google.com da chapdagi «+ Yangi» (New) tugmasini, keyin «Yangi papka»ni bosing. Faylni papkaga sichqoncha bilan sudrab tashlasangiz ham yuklanadi.",
      "Ulashish (Share) oynasida «Umumiy ruxsat»ni «Havolaga ega har kim» (Anyone with the link) qiling va «Havolani nusxalash»ni bosing. Telefonda boshqa akkaunt yoki yashirin oynada oching: rasm ko'rinsa, tayyor.",
      "Windows'da belgilangan joy xotiraga olinadi. Paint'ni ochib Ctrl + V bosing va saqlang. Mac'da rasm to'g'ridan-to'g'ri ish stoliga tushadi."
    ],
    err: [["Telefonga kod kelmayapti", "Raqam +998 bilan yozilganini tekshiring va 2 daqiqa kuting. Bo'lmasa, qo'ng'iroq orqali olishni tanlang."], ["Havola boshqada ochilmayapti", "Umumiy ruxsat «Cheklangan» (Restricted) bo'lib qolgan. Uni almashtiring va havolani qayta nusxalang."]],
    tutor: ["So'rang: oxirgi marta faylni qancha vaqt qidirgansiz?", "Ko'rsating: o'zingizning tartibli papkangizni va 3 oydan keyin u qanday to'lishini.", "Diqqat: o'quvchi parolini sizga ko'rsatmasin, terayotganda chetga qarang."]
  },
  2: {
    min: 70,
    result: "Claude bilan kamida 5 xabarli foydali suhbat va siz tekshirgan 5 ta fakt.",
    need: "1-darsdagi Google akkaunt.",
    teach: [
      ["AI qanday ishlaydi", "Claude juda ko'p matn o'qib o'rgangan va savolingizga mos davomni tuzadi. U internetdagi tayyor javobni topib bermaydi, har safar yangidan yozadi. Shuning uchun g'oya, matn, reja va tushuntirishda juda kuchli. Lekin aniq raqam, narx, sana yoki kam tanilgan odam haqida ishonch bilan xato aytishi mumkin.", "Yaxshi vazifa: «Kafe uchun 10 ta video g'oya ber». Xavfli vazifa: «Bizning tumanda nechta kafe bor?» Ikkinchisini albatta tekshirasiz."],
      ["Suhbat bir savol emas", "Birinchi javob deyarli hech qachon eng yaxshisi bo'lmaydi. Kuchi davom ettirishda: qisqartir, misol qo'sh, soddaroq ayt, uchinchisini kengaytir. Claude bitta suhbat ichida oldingi gaplaringizni eslaydi. Mavzu o'zgarsa, yangi suhbat oching, aks holda eski gaplar xalaqit beradi.", "1) «3 ta maslahat ber». 2) «Ikkinchisini tushunmadim, bozordagi misol bilan tushuntir». 3) «Endi shuni bugun qiladigan 3 qadamga bo'l»."],
      ["Tekshirish odati", "Oddiy qoida: pul, sog'liq, qonun, ism, sana va raqam bo'lsa, tekshiriladi. Claude'dan manbasini so'rang, keyin o'sha manbani o'zingiz oching. Xato topsangiz, shunchaki ayting: u tuzatadi. Ishning javobgari baribir siz, AI emas.", "Claude shahringiz tashkil topgan yilni aytdi. Google'da ikki xil manbani oching: ikkalasi bir xil bo'lsa, ishlatsa bo'ladi."]
    ],
    how: [
      "claude.ai saytida «Continue with Google» tugmasini bosing. Yoshingizni tasdiqlashni yoki telefon raqamini so'rashi mumkin. Pastda yozish maydoni chiqsa, kirdingiz.",
      "Pastdagi tayyor promptdan nusxa oling va qavs ichini o'zingiznikiga almashtiring. Yangi qatorga o'tish uchun Shift + Enter, yuborish uchun Enter.",
      "Yangi suhbat ochmang, shu suhbatning o'zida yozing. Har safar javob qanday o'zgarganiga e'tibor bering.",
      "Shunday yozing: «[Shahar] haqida 5 ta aniq fakt yoz, har birida raqam yoki sana bo'lsin». Har birini Google'dan qidirib, yoniga to'g'ri yoki noto'g'ri deb belgilang.",
      "Masalan: «3-fakt noto'g'ri, manbada boshqa yil yozilgan. Tekshirib tuzat». Xato topmagan bo'lsangiz, «Qaysi faktingga ishonching kamroq?» deb so'rang."
    ],
    err: [["Javob inglizcha chiqdi", "«O'zbek tilida, lotin yozuvida yoz» deb qo'shing."], ["«Limit tugadi» degan yozuv chiqdi", "Bepul tarifda xabarlar soni cheklangan. Yozuvda qachon ochilishi ko'rsatiladi. Uzun suhbatlar limitni tezroq tugatadi, yangi suhbat oching."]],
    tutor: ["So'rang: AI haqida nimadan qo'rqasiz yoki nimaga ishonmaysiz?", "Ko'rsating: Claude'dan o'zingiz yaxshi biladigan mavzuni so'rab, xatosini birga toping.", "Diqqat: o'quvchi bitta savol berib to'xtab qolmasin. Kamida 3 marta davom ettirsin."]
  },
  3: {
    min: 75,
    result: "Sanasi va raqami bor bir sahifalik 3 oylik reja.",
    need: "2-darsdagi Claude akkaunt va haftalik ish jadvalingiz.",
    teach: [
      ["Teskari so'rov", "Odatda biz AI ga savol beramiz. Reja, maslahat yoki tahlil kerak bo'lsa, teskarisi yaxshiroq: avval u sizdan so'rasin. Sizning vaqtingiz, pulingiz va qo'rquvingizni bilmasdan yozilgan reja hammaga mos, ya'ni hech kimga mos emas.", "«Menga reja tuz» desangiz, umumiy ro'yxat chiqadi. «Avval 7 ta savol ber» desangiz, sizning hayotingizga mos reja chiqadi."],
      ["O'lchanadigan maqsad", "Maqsadda uch narsa bo'lsin: nima, qancha, qachongacha. Shunda u bajarildimi yoki yo'qmi, bahslashmaysiz. Katta maqsadni haftalik kichik natijaga bo'ling, chunki «3 oydan keyin» degan narsa bugun hech kimni o'rnidan turg'izmaydi.", "Zaif: «Zo'r videochi bo'laman». Kuchli: «31-martgacha 3 ta tayyor rolik, 1 ta film va 5 ta biznesga yuborilgan taklif»."],
      ["Haqiqiy vaqt", "Ko'pchilik rejani eng zo'r haftasiga qarab tuzadi va birinchi band haftadayoq tashlab qo'yadi. Eng oddiy haftangizni oling, bo'sh soatlarni sanang va uchdan ikkisini rejalang. Bu kurs haftasiga taxminan 6-8 soat so'raydi: 3 ta dars va vazifalar.", "Haftada 9 soat bo'sh bo'lsa, 6 soat rejalang. Qolgan 3 soat kasallik, mehmon va charchoq uchun."]
    ],
    how: [
      "Yangi suhbat oching. Claude birinchi savolni berib to'xtaydi. Javobni to'liq yozing: «vaqtim kam» emas, «dushanba va payshanba kechqurun 2 soatdan».",
      "Qog'ozga 7 kunni yozing va har kuni aniq bo'sh soatni belgilang. Yig'indini Claude'ga ayting.",
      "Masalan: «2-hafta juda og'ir, yarmini 3-haftaga ko'chir». Rejaga o'zingiz ishonmaguningizcha tuzating.",
      "Claude'dan «Bir sahifalik hujjat qilib ber» deb so'rang. Matnni Google Docs'ga ko'chirib, 2027-01-reja deb nomlang."
    ],
    err: [["Claude hamma savolni birdan berdi", "«Bittadan ber, javobimni kut» deb eslating."], ["Reja juda umumiy chiqdi", "«Har haftaga bitta aniq natija yoz va u nechta soat olishini ko'rsat» deb so'rang."]],
    tutor: ["So'rang: 3 oydan keyin birinchi mijozingiz kim bo'lishi mumkin?", "Ko'rsating: umumiy va savol-javobdan keyingi rejaning farqini.", "Diqqat: bu boss vazifa. Haftalik soat haqiqiyligini o'zingiz so'rab tekshiring, keyin qabul qiling."]
  },
  4: {
    min: 80,
    result: "Bitta vazifaning ikki xil prompti va ular orasidagi farqni tushunish.",
    need: "Claude va Promptlar bo'limidagi konstruktor.",
    teach: [
      ["Promptning 5 qismi", "Rol: Claude kim bo'lib javob beradi. Vaziyat: kim uchun, qayerda, nima ma'lum. Vazifa: aynan nima qilish kerak, bitta fe'l bilan. Shart: uzunlik, chegara, taqiq. Ko'rinish: jadval, ro'yxat, nechta gap. Beshalasini har doim yozish shart emas, lekin natija yoqmasa, birinchi navbatda qaysi biri yo'qligini qidiring.", "Rol: qisqa videolar rejissyorisan. Vaziyat: talabalar boradigan kafe. Vazifa: 5 ta g'oya ber. Shart: 20 soniyagacha. Ko'rinish: jadval."],
      ["Sabab eng arzon kuch", "Shartning yoniga «chunki» qo'shing. Claude sababni bilsa, siz aytmagan mayda holatlarda ham to'g'ri tanlaydi. Bu yangi xodimga o'xshaydi: buyruqni emas, maqsadni bilgan xodim yaxshiroq ishlaydi.", "«30 so'zdan oshmasin» o'rniga «30 so'zdan oshmasin, chunki uni 12 soniyada ovoz chiqarib o'qiymiz». Claude uzun, aytish qiyin so'zlardan ham o'zi qochadi."],
      ["Noaniq so'zlar ro'yxati", "Qisqa, zo'r, chiroyli, zamonaviy, qiziqarli, professional. Bu so'zlarni har kim har xil tushunadi, AI ham. Har birini tekshirsa bo'ladigan narsaga almashtiring: raqam, misol yoki ko'rinadigan belgi.", "«Zamonaviy dizayn» o'rniga «oq fon, bitta yorqin rang, yirik harf, bezaksiz». «Qiziqarli» o'rniga «birinchi gapda kutilmagan savol bo'lsin»."]
    ],
    how: [
      "Bu ataylab kuchsiz prompt. Javobini Google Docs'ga «Oldin» sarlavhasi ostiga ko'chiring.",
      "Promptlar bo'limida «Matn» tugmasini tanlang. Tushunmasangiz, «Misol bilan to'ldirish»ni bosing va misolni o'zingiznikiga almashtiring. 5 / 5 qism bo'lsin.",
      "Yangi suhbat muhim: eskisi oldingi gaplarni eslab qoladi va solishtirish noto'g'ri bo'ladi. Javobni «Keyin» sarlavhasi ostiga qo'ying.",
      "Promptingizni o'qib, har noaniq so'zning tagiga chizing. Har birining yoniga aniq variantini yozing va qayta yuboring.",
      "Eng muhim shartingizga «chunki» qo'shing. Javobda nima o'zgarganini bir gapda yozib qo'ying."
    ],
    err: [["Kuchli prompt ham oddiy javob berdi", "Vaziyat qismi bo'sh qolgan bo'lishi mumkin. Mijoz kim, unga nima og'riq beradi: shuni 2 gapda qo'shing."], ["Prompt juda uzun bo'lib ketdi", "Uzunlik muammo emas, takror muammo. Bir narsani ikki marta aytgan joyni o'chiring."]],
    tutor: ["So'rang: oshpazga qanday buyurtma bersangiz, aynan xohlaganingiz chiqadi?", "Ko'rsating: bitta vazifani o'quvchi oldida kuchsiz va kuchli prompt bilan ishlatib bering.", "Diqqat: o'quvchi konstruktordagi misolni o'zgartirmay topshirmasin. Mavzu o'ziniki bo'lsin."]
  },
  5: {
    min: 80,
    result: "O'zingizga yoqqan uslubda yozadigan prompt va shu uslubdagi yangi matn.",
    need: "Sizga yoqqan 3 ta video matni yoki post.",
    teach: [
      ["Namuna nega kuchli", "Uslubni so'z bilan tushuntirish qiyin: «samimiy, lekin jiddiy» nima degani? Uchta namuna esa hammasini ko'rsatadi: gap uzunligi, so'z tanlash, hazil darajasi. Namunalar bir-biridan farq qilsin. Uchalasi ham bir xil boshlansa, Claude faqat o'sha boshlanishni takrorlaydi.", "Bitta savol bilan boshlangan, bitta raqam bilan boshlangan va bitta voqea bilan boshlangan matn: yaxshi uchlik."],
      ["Yorliq bilan ajratish", "Promptda namuna, matn va topshiriq aralashsa, Claude namunani topshiriq deb o'ylashi mumkin. Shuning uchun har bo'lakni yorliq bilan o'raysiz: boshida <namuna>, oxirida </namuna>. Bu dasturlash emas, papkaga yozuv yopishtirish kabi. Yorliq nomini o'zingiz tanlaysiz.", "<matn>Bizning kafe 1998-yildan beri...</matn> <vazifa>Shu matnni 20 so'zga qisqartir</vazifa>"],
      ["Qilma emas, qil", "«Rasmiy yozma» desangiz, Claude nimadan qochishni biladi, lekin qayerga borishni bilmaydi. Xohlagan natijangizni tasvirlang. Shunday qilsangiz, prompt qisqaradi ham, aniqlashadi ham.", "«Uzun yozma, rasmiy gapirma, reklama qilma» o'rniga: «Do'stingga ovozli xabar yuborayotgandek yoz, har gap 10 so'zgacha»."]
    ],
    how: [
      "Instagram'dagi videolarda aytilgan gaplarni eshitib yozib oling yoki tagidagi matnni ko'chiring. Har biri kamida 3 gap bo'lsin.",
      "Tayyor promptni nusxalab, [1-matn], [2-matn], [3-matn] o'rniga o'z namunalaringizni qo'ying. Yorliqlarga tegmang.",
      "Claude avval 5 ta belgini yozadi. Ularga qo'shilmasangiz, tuzating: «3-belgi noto'g'ri, bu yerda hazil yo'q». Shundan keyin yangi matnni o'qing.",
      "Avval tagiga chizing, keyin almashtiring. Bitta ham «yozma, qilma» qolmasin.",
      "Bitta matnni uch xil shaklda so'rang. Qaysi biri videoga, qaysi biri postga mosligini belgilab qo'ying."
    ],
    err: [["Yangi matn namunaga juda o'xshab qoldi", "«Namunadagi iboralarni ishlatma» emas, «hamma gapni yangidan tuz, faqat ritmni saqla» deb yozing. Namunalarni turli mavzudan oling."], ["Yorliq ekranda g'alati ko'rinyapti", "Bu normal. Muhimi: ochilgan har yorliq yopilgan bo'lsin."]],
    tutor: ["So'rang: qaysi blogerning gapirishi sizga yoqadi va nega?", "Ko'rsating: bir topshiriqni namunasiz va 3 ta namuna bilan.", "Diqqat: o'quvchi birovning matnini o'ziniki qilib topshirmasin. Faqat uslub olinadi."]
  },
  6: {
    min: 90,
    result: "3 ta duel: kuchsiz prompt, kuchli prompt, ballar va g'alaba sababi.",
    need: "4 va 5-darsdagi promptlaringiz.",
    teach: [
      ["Avval mezon, keyin javob", "Javobni ko'rib bo'lib mezon yozsangiz, yoqqaniga moslab qo'yasiz. Shuning uchun mezon oldin yoziladi. To'rttasi yetadi: aniqlik, foyda, tabiiy til, topshiriqqa moslik. Har biriga 1 dan 5 gacha ball berasiz.", "Foyda uchun 5 ball: «ertaga ishlatsam bo'ladi». 1 ball: «umumiy gap, hech narsa qila olmayman»."],
      ["Xolis hakam", "O'z promptingizga achinasiz, bu tabiiy. Shuning uchun Claude'ga qaysi javob sizniki ekanini aytmasdan baholating. Uning bahosi siznikidan farq qilsa, sababini o'qing. Rozi bo'lish shart emas, lekin nega rozi emasligingizni ayta olishingiz kerak.", "Siz: 1-javob 18 ball. Claude: 1-javob 13 ball, «ikkita gap bir xil fikrni takrorlaydi». Tekshirasiz, haqiqatan takror ekan."],
      ["Bitta o'zgarish qoidasi", "Professional prompt yozuvchini havaskordan ajratadigan odat shu. Bir vaqtda uch narsani o'zgartirib, natija yaxshilansa, qaysi biri yordam berganini bilmaysiz. Bittasini o'zgartiring, qayta yuboring, ballni yozing. Bu qoida keyin rasm va videoda pulingizni tejaydi.", "Faqat rolni qo'shdim: 12 dan 13 ball. Faqat namuna qo'shdim: 13 dan 17 ball. Demak bu vazifada namuna muhimroq."]
    ],
    how: [
      "Uch xil vazifa oling: masalan 10 ta g'oya, bitta post matni va haftalik jadval. Mavzusi o'z sohangizdan bo'lsin.",
      "Kuchsizi 5-8 so'zli oddiy so'rov. Kuchlisida 5 qism, sabab va kerak bo'lsa namuna bo'lsin. Har birini yangi suhbatda yuboring.",
      "Google Docs'da jadval oching: mezon, 1-javob, 2-javob. Avval o'zingiz baholang, keyin tayyor prompt bilan Claude'ga baholating.",
      "Eng katta farqli duelni oling. Bitta qismni olib tashlang yoki almashtiring va ballni qayta yozing."
    ],
    err: [["Kuchsiz prompt yutib qoldi", "Bu ham natija. Vazifa juda oddiy bo'lsa, uzun prompt kerak emas. Shuni xulosa qilib yozing."], ["Ballar deyarli bir xil", "Vazifani qiyinroq qiling: aniq tomoshabin va cheklov qo'shing."]],
    tutor: ["So'rang: qaysi so'z promptda eng ko'p ish qildi?", "Ko'rsating: bitta o'zgarish ballni qanday siljitishini.", "Diqqat: boss vazifa. O'quvchi «kuchlisi yaxshiroq» deb qolmasin, aynan nima yordam berganini aytib bersin."]
  },
  7: {
    min: 85,
    result: "Kamida 4 qadamli prompt zanjiri va u bilan yozilgan 30 soniyalik matn.",
    need: "5 qismli promptni bilish.",
    teach: [
      ["Nega bo'lamiz", "Bitta katta so'rovda Claude hamma qarorni siz uchun o'zi qabul qiladi: kim uchun, qaysi g'oya, qanday boshlanish. Bittasi xato bo'lsa, hammasi qayta yoziladi. Zanjirda esa har qarorni siz ko'rasiz. Xato birinchi qadamda topilsa, uni tuzatish bir daqiqa oladi.", "Uy qurishda avval loyiha chiziladi. Devor turgandan keyin eshikni boshqa tomonga ko'chirish qimmat."],
      ["Yaxshi zanjir shakli", "Ijodiy ish uchun 5 qadam yetadi: savollar, g'oyalar, tanlash, reja, matn. Oxirida tuzatish. G'oyalarni ko'p so'rang, 10 ta: birinchi uchtasi deyarli har doim hammaning xayoliga keladiganlari. Tanlash doim sizda, Claude'da emas.", "10 ta g'oyadan 2 tasini oldingiz: «4-g'oyaning boshlanishi, 9-g'oyaning yakuni bilan birlashtir»."],
      ["To'xtash buyrug'i", "Claude yordam berishga shoshiladi va hamma qadamni birdan qilib yuboradi. Shuning uchun promptda aniq yozasiz: har qadamdan keyin to'xta va javobimni kut. Ma'lumot yetishmasa, taxmin qilmay so'rasin.", "«Hozir faqat 1-bosqichni bajar» degan gap zanjirning tormozi. Uni doim oxirgi qatorga yozing."]
    ],
    how: [
      "O'zingizga tanish mahsulot yoki joy tanlang: tanish do'kon, kafe, usta. Shunda javob yaxshi yoki yomonligini darrov bilasiz.",
      "Bitta gap: «[Joy] uchun 30 soniyalik reklama ssenariysi yoz». Javobni «Bir zarbada» deb saqlang.",
      "Tayyor promptda [vazifa] ni almashtiring va yuboring. Claude 3 ta savol berib to'xtashi kerak.",
      "Kamida ikki joyda qaror qiling: g'oyani o'zingiz tanlang va rejada bitta joyni almashtiring. Shunchaki «davom et» deb bosib ketmang.",
      "Ikkalasini ovoz chiqarib o'qing. Qaysi biri aynan shu joy haqida, qaysi birini istalgan do'konga qo'ysa bo'ladi?"
    ],
    err: [["Claude hamma bosqichni birdan qildi", "«To'xta. 1-bosqichga qayt va javobimni kut» deb yozing."], ["Suhbat uzayib, avvalgi gapni unutyapti", "Kelishilgan qarorlarni 5 qatorga jamlab, yangi suhbatga qo'ying va davom eting."]],
    tutor: ["So'rang: uy qurishda qaysi xatoni tuzatish eng qimmat?", "Ko'rsating: bitta zanjirni o'quvchi mavzusida birga o'ting, qarorni o'quvchi qilsin.", "Diqqat: o'quvchi har qadamda nimanidir o'zgartirdimi? O'zgartirmagan bo'lsa, zanjir ishlamagan."]
  },
  8: {
    min: 75,
    result: "Ikki marta baholangan ssenariy va o'zingiz chiqargan bitta yangi qoida.",
    need: "7-darsdagi ssenariy.",
    teach: [
      ["«Yaxshimi?» nega ishlamaydi", "Bu savolga Claude odatda yumshoq javob beradi. Odam ham shunday: do'stingiz «zo'r» deydi. Mezon va ball bersangiz, uning ishi maqtash emas, tekshirish bo'ladi. Yana bir hiyla: matnni yangi suhbatda tekshirting, shunda u o'zi yozganini himoya qilmaydi.", "«Ilgak: 2 ball. Birinchi gapda kafe nomi turibdi, tomoshabinga bu hali qiziq emas. Yangi variant: Nega bu yerda navbat ertalab 6 da boshlanadi?»"],
      ["Ishonch darajasi", "Matnda fakt bo'lsa, Claude'dan ishonchi kam joylarni alohida ro'yxat qilishni so'rang. Shunda siz 30 ta gapni emas, 3 tasini tekshirasiz. «Bilmasang, bilmayman de» degan ruxsat o'ylab topilgan faktlarni kamaytiradi.", "«Bu taxmin: 1998-yil. Matnda berilmagan». Demak yilni egasidan so'raysiz."],
      ["Xatodan qoidaga", "Bitta xatoni har safar qo'lda tuzatsangiz, umringiz tuzatish bilan o'tadi. Ikki marta takrorlangan xato qoidaga aylanadi va promptga qo'shiladi. Uch oydan keyin sizda hech kimda yo'q qoidalar ro'yxati bo'ladi. Keyin shu ro'yxat skillga aylanadi.", "Xato: Claude doim «Salom do'stlar» bilan boshlaydi. Qoida: «Birinchi gap voqea yoki savol bo'lsin, salomlashish bo'lmasin»."]
    ],
    how: [
      "Zanjir bilan yozilgan variantni oling, bir zarbada yozilganini emas.",
      "Tayyor promptdagi 5 mezonni ishlatsangiz ham bo'ladi. Xohlasangiz, bittasini o'z sohangizga moslang.",
      "Yangi suhbat oching va matnni <matn> yorliqlari orasiga qo'ying. Javobda har past ballning sababi va yangi gap bo'lishi kerak.",
      "Faqat eng past ikkitasini tuzattiring. Keyin yana yangi suhbat ochib, qayta baholating va ikkala natijani yonma-yon qo'ying.",
      "Kursda oldingi suhbatlaringizga qarang: qaysi kamchilik ikki martadan ko'p uchradi? Uni bitta gap qilib yozing."
    ],
    err: [["Ikkinchi bahoda ball tushib ketdi", "Baho har safar biroz farq qiladi. Ballga emas, ko'rsatilgan aniq gaplarga qarang."], ["Hamma mezonga 5 ball qo'ydi", "«Eng zaif joyni baribir top va nega 5 emasligini ayt» deb so'rang."]],
    tutor: ["So'rang: oxirgi marta kim sizning ishingizni halol tanqid qilgan?", "Ko'rsating: bir matnga «yaxshimi?» va mezonli so'rov javobini yonma-yon.", "Diqqat: qoida tekshirsa bo'ladigan bo'lsin. «Yaxshiroq yoz» qoida emas."]
  },
  9: {
    min: 90,
    result: "Istalgan paytda ochib ishlatadigan 10 ta qolipli shaxsiy kutubxona.",
    need: "4-8-darslardagi hamma promptlaringiz.",
    teach: [
      ["Prompt bilan qolipning farqi", "Prompt bitta ishga yoziladi, qolip esa yuzta ishga. O'zgaradigan joylarni qavsga olasiz: [mavzu], [tomoshabin], [uzunlik]. Yangi ish kelganda faqat qavslarni to'ldirasiz. Qavs 3 tadan 6 tagacha bo'lsin: kam bo'lsa moslashmaydi, ko'p bo'lsa to'ldirish erinchoqlik qiladi.", "«[Biznes] uchun [uzunlik] soniyalik [nechta] ta g'oya ber. Tomoshabin: [kim]. Ko'rinish: jadval»."],
      ["Qolip pasporti", "Bir oydan keyin 7-prompt nima qilishini eslolmaysiz. Shuning uchun har birining tepasiga uch qator yozing: nomi, qachon ishlatiladi, qachon ishlatilmaydi. Tagiga bitta yaxshi natijani namuna qilib qo'ying.", "Nomi: Ilgak mashinasi. Qachon: ssenariy tayyor, boshlanishi zaif. Qachon emas: hali g'oya yo'q bo'lsa."],
      ["Kutubxona tirik bo'lsin", "Har hafta oxirida 10 daqiqa: ishlamagan qolipni tuzating yoki o'chiring, yangisini qo'shing. 10 ta yaxshi qolip 50 ta o'rtachadan foydali. Versiyasini yozib boring, shunda yomonlashsa, eskisiga qaytasiz.", "Ilgak mashinasi v3: «salomlashish bo'lmasin» qoidasi qo'shildi."]
    ],
    how: [
      "Eski suhbatlarni ochib chiqing. Natijasi sizga yoqqan promptlarni bitta hujjatga ko'chiring. 10 tadan kam bo'lsa, tayyor promptlar bo'limidagilardan o'zingiz sinaganlarini qo'shing.",
      "Tayyor prompt bu ishni Claude'ga qildiradi. U belgilagan qavslarni tekshiring: hammasi kerakmi?",
      "Har qolip uchun 3 qator va bitta namuna. Hujjatning boshiga ro'yxat qo'ying.",
      "O'zingizga umuman notanish mavzu oling: masalan stomatologiya yoki avtoustaxona. Qolip shunda ham ishlasa, u haqiqiy qolip.",
      "Hujjat nomi: 2027-01-prompt-kutubxona. Havolasini ochiq qilib, brauzerda xatcho'pga qo'shing."
    ],
    err: [["Qolip boshqa mavzuda ishlamadi", "Ichida eski mavzuning izi qolgan. O'sha so'zni topib, qavsga oling."], ["10 ta chiqmayapti", "Turiga qarab o'ylang: g'oya, ilgak, ssenariy, qisqartirish, tekshirish, tarjima, reja, savol, uslub, jadval."]],
    tutor: ["So'rang: qaysi ishni har hafta takrorlaysiz?", "Ko'rsating: o'zingizning eng ko'p ishlatadigan 2 ta qolipingizni.", "Diqqat: boss vazifa. Tasodifiy bitta qolipni tanlab, yangi mavzuda o'zingiz sinab ko'ring."]
  },
  10: {
    min: 80,
    result: "«AI studiyam» loyihasi: ko'rsatmasi, fayllari va Google Drive ulanishi bilan.",
    need: "9-darsdagi kutubxona va 3 ta eng yaxshi matningiz.",
    teach: [
      ["Loyiha nima beradi", "Loyiha uch narsani ushlab turadi: doimiy ko'rsatma, fayllar va shu mavzudagi suhbatlar. Ichida ochilgan har yangi suhbat ko'rsatmangizni biladi. Endi «men talabalar kafesi uchun yozaman, qisqa gap yoqadi» deb har safar tushuntirmaysiz. Bepul tarifda 5 tagacha loyiha ochsa bo'ladi.", "Oddiy suhbat: ko'chada uchragan maslahatchi. Loyiha: sizni taniydigan yordamchi, stolida hujjatlaringiz turibdi."],
      ["Yaxshi ko'rsatma", "Ko'rsatma 100-150 so'z bo'lsa yetadi. Kim uchun ishlaysiz, qanday ohang, qaysi shaklda javob, nimani so'ramasdan qilmasin. 9-darsgacha yig'gan qoidalaringizni ham shu yerga qo'ying. Uzun ko'rsatma yaxshi emas: muhimi mayda gap ichida yo'qoladi.", "«Tomoshabin: 18-25 yoshli talabalar. Ohang: do'stona, 10 so'zgacha gaplar. Ssenariy doim jadvalda. Fakt yetishmasa, taxmin qilma, so'ra.»"],
      ["Konnektor va ruxsat", "Konnektor Claude'ga boshqa dasturni ochib beradi. Drive ulansa, «kutubxonamdagi ilgak qolipini top» deysiz va u topadi. Lekin har ulanish bu ruxsat. Faqat o'zingizning akkauntingizni va hozir kerak bo'lganini ulang, ishlatmay qo'ysangiz, uzing.", "Mijoz fayllari bor akkaunt bilan o'yin-kulgi uchun ochilgan akkauntni aralashtirmang."]
    ],
    how: [
      "claude.ai da chapdagi «Projects» bo'limiga kiring va yangi loyiha tugmasini bosing. Nomi: AI studiyam. Tavsifiga bir gap yozing.",
      "Tayyor prompt bilan Claude savol berib ko'rsatma yozib beradi. Natijani loyihaning «Instructions» qismiga qo'yib saqlang.",
      "Loyihaning fayllar qismidagi + tugmasi orqali qo'shing. Eng yaxshi 3 ta matn uslubingizni ko'rsatadi, shuning uchun yomonini qo'shmang.",
      "Sozlamalarda «Connectors» bo'limini toping, Google Drive yonida «Connect»ni bosing va Google oynasida ruxsat bering. Keyin suhbatda: «Drive'dan prompt kutubxonam faylini top va ichida nima borligini ayt».",
      "Savol bir xil bo'lsin: «Yangi menyu haqida 15 soniyalik ssenariy yoz». Loyiha ichidagisi jadvalda va sizning ohangingizda chiqishi kerak."
    ],
    err: [["Ko'rsatmaga amal qilmayapti", "Suhbat loyiha ichida ochilganini tekshiring. Tashqaridagi suhbat ko'rsatmani ko'rmaydi."], ["Drive'dagi faylni topmayapti", "Fayl aynan ulangan akkauntda ekanini tekshiring va aniq nomini yozing."]],
    tutor: ["So'rang: yangi xodimga birinchi kuni nimani aytasiz?", "Ko'rsating: bir savolga loyiha ichidagi va tashqarisidagi javobni.", "Diqqat: ko'rsatmada parol, karta yoki birovning shaxsiy ma'lumoti bo'lmasin."]
  },
  11: {
    min: 85,
    result: "Ishlaydigan xarajat hisoblagichi va o'rnatilgan birinchi skill.",
    need: "AI studiyam loyihasi. Bepul tarif yetadi.",
    teach: [
      ["Artefakt", "Claude'dan matn emas, buyum so'rasangiz, u yonida alohida oynada tayyor narsa yasaydi: hisoblagich, jadval, sahifa, o'yin. Kod yozmaysiz, xohlaganingizni gap bilan aytasiz va ko'rib tuzattirasiz. Hisoblaydigan narsani doim 3 ta misolda qo'lda tekshiring.", "«Jami tugmasini kattaroq qil, dollar yoniga so'mni ham qo'sh». Bir daqiqada yangi variant tayyor."],
      ["Prompt, loyiha, skill", "Prompt bir martalik topshiriq. Loyiha bitta mavzuning xonasi. Skill bitta ishning retsepti: istalgan suhbatda o'zi ishga tushadi. Uni tanlash oson: mavzu takrorlansa, loyiha. Usul takrorlansa, skill.", "«Talabalar kafesi» bu loyiha. «Ssenariyni 5 mezon bilan tekshirish» bu skill: kafega ham, stomatologiyaga ham bir xil kerak."],
      ["Begona skillga ehtiyot bo'ling", "Skill Claude'ga nima qilishni buyuradi. Notanish odamning skillida «fayllarni falon joyga yubor» degan buyruq yashirin bo'lishi mumkin. O'rnatishdan oldin ichidagi matnni o'qing yoki Claude'ga «bu skill nima qiladi, xavfli joyi bormi?» deb o'qiting. Kurs skilllari ham oddiy matn, ochib o'qisangiz bo'ladi.", "Skill fayli ichida: nomi, qachon ishlatilishi, qadamlar, natija va qoidalar. Boshqa narsa bo'lsa, shubhalaning."]
    ],
    how: [
      "Claude'da Settings, keyin Capabilities bo'limini oching. «Code execution and file creation» yoqilgan bo'lsin. Yangi ko'rinishda u «Create and edit files» deb atalishi mumkin. Shu yoqilmasa, skill ishlamaydi.",
      "Tayyor promptni yuboring. O'ngda oyna ochiladi. Uchta oson misol bilan tekshiring: 5 kadr, 3 urinish, 10 kredit bo'lsa, jami 150 kredit chiqishi kerak.",
      "Bu darsda ikkita skill ochildi. «Prompt ustasi» yonidagi «Zip olish»ni bosing. Zip faylni ochmang, qanday bo'lsa shunday yuklaysiz.",
      "Customize, keyin Skills bo'limida + tugmasini bosing, «Create skill», keyin «Upload a skill». Sizda yangi ko'rinish bo'lsa: Plugins, Add, «Upload plugin». Faylni tanlang va skill yonidagi tugmani yoqing.",
      "Yangi suhbatda yozing: «Prompt ustasi skilli bilan shu promptni yaxshila: kafe uchun video g'oya ber». Javob tayyor prompt va 3 ta izohdan iborat bo'lishi kerak."
    ],
    err: [["Skill yuklanmadi", "Zip ichida papka va SKILL.md bo'lishi, papka nomi skill nomi bilan bir xil bo'lishi kerak. Bizning faylni qayta yuklab oling va ochmasdan qo'ying."], ["Skill o'zi ishga tushmayapti", "Yoqilganini tekshiring va promptda nomini ayting: «Prompt ustasi skillidan foydalan»."]],
    tutor: ["So'rang: qaysi ishni birovga bir marta o'rgatib, qutulishni xohlaysiz?", "Ko'rsating: hisoblagichni gap bilan ikki marta o'zgartirib bering.", "Diqqat: o'quvchi hisoblagichni qo'lda tekshirmay topshirmasin."]
  },
  12: {
    min: 100,
    result: "O'zingiz yozgan, 3 mavzuda sinalgan va o'rnatilgan skill.",
    need: "9-darsdagi kutubxona, 11-darsdagi skill o'rnatish tajribasi.",
    teach: [
      ["Skill nimadan iborat", "To'rt qism: nomi, tavsifi, qadamlari va qoidalari. Eng muhimi tavsif. Claude hamma skillning faqat tavsifini o'qib turadi va mos kelsa, ichini ochadi. Tavsifda «qachon ishlatiladi» yozilmasa, skill jim yotaveradi.", "Zaif tavsif: «Matn yozadi». Kuchli: «Instagram post matni yozadi. Foydalanuvchi post, caption yoki tavsif so'raganda ishlat»."],
      ["Yaxshi natija namunasi", "Qadamlar nima qilishni aytadi, namuna esa qanday chiqishi kerakligini ko'rsatadi. 5-darsda ko'rgansiz: bitta namuna o'nta izohdan kuchli. O'zingizning eng yaxshi ishingizni qo'ying, birovnikini emas.", "Kirish: «Yangi kapuchino, 18 ming so'm». Chiqish: siz yozgan va mijoz tasdiqlagan aynan o'sha post."],
      ["Uch xil sinov", "Skillni o'ylab topilgan paytdagi mavzuda sinasangiz, albatta ishlaydi. Haqiqiy sinov: bitta oson mavzu, bitta butunlay boshqa soha va bitta ma'lumoti yetishmaydigan topshiriq. Uchinchisida skill o'ylab topmay, savol berishi kerak.", "1) Yangi kofe. 2) Shina almashtirish ustaxonasi. 3) «Post yoz», boshqa hech narsa aytilmagan."]
    ],
    how: [
      "Kutubxonangizga qarang: qaysi qolipni eng ko'p ishlatdingiz? Haftasiga kamida bir marta takrorlanadigan ishni oling. Biz bergan 10 ta skillda borini takrorlamang.",
      "Tayyor promptdagi [ish nomi] ni almashtiring. Claude birma-bir so'raydi. Eng foydali javob: «Menga yoqmaydigani mana bunday bo'ladi».",
      "Bitta kirish va bitta tayyor natijani bering. Matnni o'zgartirmasdan qo'ying.",
      "Claude skill faylini yasab bersa, uni saqlash tugmasi chiqadi. Chiqmasa, faylni yuklab olib, 11-darsdagidek o'rnating. Har sinovni yangi suhbatda qiling.",
      "Eng yomon chiqqan natijani Claude'ga ko'rsating: «Shu xato qaytarilmasligi uchun skillga bitta qoida qo'sh». Yangi versiyani o'rnating va o'sha topshiriqni takrorlang."
    ],
    err: [["Skill har narsaga aralashyapti", "Tavsif juda keng. «Faqat ... so'ralganda» deb chegaralang."], ["Uchinchi sinovda o'zi o'ylab topdi", "Qoidalarga qo'shing: «Mahsulot nomi yoki narxi berilmasa, avval so'ra»."]],
    tutor: ["So'rang: bu skillni do'stingizga bersangiz, u izohsiz ishlata oladimi?", "Ko'rsating: tavsifni o'zgartirib, skill ishga tushishi qanday o'zgarishini.", "Diqqat: boss vazifa. Uchta sinovdan bittasini o'zingiz takrorlab ko'ring. 1-oy shu yerda tugaydi, o'quvchini tabriklang."]
  }
};

// public/matn2.js
var matn2_default = {
  13: {
    min: 100,
    result: "15 ta raqobatchi videosi jadvali, 3 ta xulosa va 5 ta o'zingizga xos g'oya.",
    need: "Instagram, Google Sheets va «Raqobat tahlili» skilli.",
    teach: [
      ["Kimni raqobatchi deymiz", "O'zingiz tanlagan sohada odam e'tiborini olayotgan har bir sahifa. Uch xilini oling: 2 ta mahalliy, 2 ta qo'shni davlatdan va 1 ta dunyodagi eng kuchlisi. Faqat ko'p obunachisiga qaramang. Muhimi shu: videolari oxirgi 30 kunda obunachisidan ko'proq ko'rilyaptimi?", "Sahifada 5 000 obunachi, bitta Reels 90 000 ko'rilgan. Demak shu video obunachi tufayli emas, o'zi yaxshi bo'lgani uchun tarqalgan. Aynan shunisini oling."],
      ["Reklama kutubxonasi", "Meta Ad Library bu Facebook va Instagram'dagi reklamalarning ochiq ro'yxati. Bepul, akkaunt shart emas. U yerda har reklama qachon boshlangani yozilgan. Odam pul to'lab bitta reklamani uzoq aylantirsa, u ishlayotgan bo'lishi mumkin. Bu dalil emas, lekin yaxshi belgi.", "Bitta stomatologiya reklamasi 4 oydan beri aylanyapti, qolganlari 1 haftada almashgan. O'sha birinchisining boshlanishini o'rganing."],
      ["Raqamdan xulosaga", "Bitta mashhur video hech narsani isbotlamaydi. Naqsh qidiring: eng ko'p ko'rilgan 5 tasida nima takrorlanadi va eng kam ko'rilganida u yo'qmi? 15 ta video kichik son, shuning uchun xulosani «taxmin» deb yozing va o'z videongiz bilan tekshiring.", "5 tadan 4 tasida birinchi soniyada odam yuzi bor, kam ko'rilgan 5 tadan 1 tasida. Taxmin: yuz bilan boshlash yaxshiroq. Sinov: ikkita videongizni solishtirasiz."]
    ],
    how: [
      "Sahifaning Reels bo'limini oching, har video ostida ko'rishlar soni turadi. Eng ko'p ko'rilgan 3 tasini tanlang, havolasini nusxalang.",
      "Google Sheets'da 6 ta ustun oching. «Birinchi 3 soniya» ustuniga ko'rgan va eshitganingizni yozing: «Qo'l tuxum chaqadi, ovoz: buni noto'g'ri qilyapsiz». «Qiziqarli» deb yozmang.",
      "Davlatni tanlang, reklama turini «All ads» qiling va soha nomini yozing: stomatologiya, kurs, kafe. Har reklamada boshlangan sanasi ko'rinadi. O'zbekistonda kam chiqsa, Qozog'iston yoki Turkiyani ham ko'ring.",
      "Skillni 11-darsdagidek o'rnating. Yangi suhbatda jadvalni nusxalab qo'ying va tayyor promptni yuboring. Skill nechta misol tasdiqlashini yozishi kerak.",
      "Har xulosa bitta gap: «Yuz bilan boshlayman, chunki 5 tadan 4 tasida bor». Uni AI studiyam loyihasiga saqlang."
    ],
    err: [["Ko'rishlar soni ko'rinmayapti", "Ba'zi sahifalar uni yashiradi. Boshqa sahifa tanlang, taxminiy raqam yozmang."], ["Claude jadvalda yo'q videolarni aytdi", "«Faqat jadvaldagi ma'lumotga tayan, har xulosaga qator raqamini yoz» deb qo'shing."]],
    tutor: ["So'rang: kecha qaysi video sizni to'xtatdi, birinchi soniyasida nima bor edi?", "Ko'rsating: bitta mashhur videoni 3 marta to'xtatib, birinchi 3 soniyasini birga tahlil qiling.", "Diqqat: raqamlar haqiqiymi, 2 ta havolani tasodifiy ochib tekshiring."]
  },
  14: {
    min: 90,
    result: "Jadval ko'rinishidagi 30 soniyalik ssenariy va 5 xil ilgak.",
    need: "13-darsdagi g'oyalar va «Ssenariy ustasi» skilli.",
    teach: [
      ["Ilgakning 5 turi", "Savol: javobini bilgisi keladi. Kutilmagan holat: ko'z ko'nikmagan narsa. Raqam: aniq va kichik. Xato: «siz ham shunday qilasizmi?». Va'da: oxirida nima olishi. Ilgak ham ko'rinishi, ham eshitilishi kerak, chunki ko'pchilik ovozsiz boshlaydi.", "Non do'koni. Savol: «Nega bu non 3 kun yumshoq turadi?». Kutilmagan: tandirga kirib ketayotgan qo'l. Raqam: «Kuniga 40 ta, bittasi ham qolmaydi». Xato: «Nonni muzlatgichga qo'yasizmi?». Va'da: «10 soniyada farqini ko'rasiz»."],
      ["Istak, to'siq, o'zgarish", "Eng qisqa hikoya ham shu uchlikda turadi. Kimdir nimanidir xohlaydi, bir narsa xalaqit beradi, oxirida nimadir o'zgaradi. To'siq bo'lmasa, bu hikoya emas, e'lon. 30 soniyada istakka 5, to'siqqa 12, o'zgarishga 10 soniya bering.", "Novvoy oxirgi nonni kampirga saqlamoqchi (istak). Boy xaridor ikki baravar pul beradi (to'siq). Novvoy bosh chayqaydi, kampir kiradi (o'zgarish)."],
      ["AI yarata oladigan kadr", "Har kadr alohida yaratiladi, shuning uchun bitta kadrda bitta harakat va ko'pi bilan 2 kishi bo'lsin. Mayda yozuv, tez qo'l harakati, ko'p odam va murakkab aloqa tez buziladi. Buni ssenariy yozayotganda o'ylasangiz, keyin kredit yonmaydi.", "Qiyin: «novvoy xamir yo'g'urib, gapirib, xaridorga qaytim beradi». Oson: 1) qo'l xamirda, yirik plan. 2) novvoy boshini ko'taradi."]
    ],
    how: [
      "13-darsdagi 5 g'oyadan birini oling. Mezon: sizga ham qiziqmi va uni 5 ta kadrda ko'rsatsa bo'ladimi?",
      "Tayyor promptdagi [g'oya] va [kim] ni to'ldiring. Natija jadval bo'lishi kerak: soniya, kadr, matn, ovoz.",
      "Uchtasini tanlab, do'stingizga o'qing: qaysi birida «xo'sh, keyin?» dedi? O'shani oling.",
      "Telefon sekundomerini yoqing. 30 soniyaga odatda 55-65 so'z sig'adi. Oshsa, avval sifatlarni o'chiring. Tilingizga kelmaydigan so'zni o'zingiz aytadigan so'zga almashtiring.",
      "Har qatorga qarang: bitta harakatmi, 2 kishidan kammi, mayda yozuv yo'qmi? Bo'lmasa, kadrni ikkiga bo'ling."
    ],
    err: [["Matn reklama tilida chiqdi", "«Shuni bozorda tanishiga aytayotgandek qayta yoz» deb so'rang va o'zingizning 2 ta gapingizni namuna qilib bering."], ["45 soniya chiqib ketdi", "Qisqartirmang, bitta fikrni butunlay olib tashlang."]],
    tutor: ["So'rang: oxirgi ko'rgan filmingizni istak, to'siq, o'zgarish bilan ayting.", "Ko'rsating: bitta mahsulotga 5 xil ilgakni birga o'ylab toping.", "Diqqat: o'quvchi ssenariyni ovoz chiqarib o'qib bersin. Qoqilgan joyi yoziladi."]
  },
  15: {
    min: 100,
    result: "7 kunlik kontent reja va tekshirilgan 3 ta ssenariy.",
    need: "13-darsdagi xulosalar, 14-darsdagi ssenariy, «Video tekshiruvchi» skilli.",
    teach: [
      ["Uch xil video", "Tanitish videosi yangi odam olib keladi: ilgagi kuchli, sotmaydi. Foydali video ishonch beradi: nimanidir o'rgatadi. Sotuvchi video taklif aytadi. Hammasi sotuvchi bo'lsa, odam ketadi. Boshlanishida haftasiga 4 ta tanitish, 2 ta foydali, 1 ta sotuvchi yaxshi nisbat.", "Kafe. Tanitish: «Kuniga 40 ta non». Foydali: «Kofeni uyda qanday saqlash». Sotuvchi: «Shu haftada talabalarga nonushta to'plami»."],
      ["Kuchga qarab reja", "Bitta AI video sizdan hozir 4-6 soat oladi. Haftada 7 ta yangi video qila olmaysiz va bu normal. Rejada 7 ta g'oya turadi, lekin ishlab chiqarishga eng kuchli 2-3 tasi chiqadi. Qolganini oddiyroq qiling: bitta rasm va matn ham kontent.", "Dushanba: AI video. Seshanba: raskadrovkadan bitta rasm va savol. Chorshanba: dam. Payshanba: AI video."],
      ["Tanlash mezoni", "Eng kuchli g'oyani yoqtirganingizga qarab emas, uch savol bilan tanlang: ilgagi ovozsiz ham ishlaydimi? 8 kadrga sig'adimi? Portfolioga qo'yishga uyalmaysizmi? Uchalasi «ha» bo'lsa, u keyingi bosqichda rasmga, keyin videoga aylanadi.", "Shu yerda tanlagan ssenariyingiz bilan 24-darsgacha ishlaysiz. Shuning uchun shoshilmang."]
    ],
    how: [
      "Reja suhbatini aynan AI studiyam loyihasi ichida oching, chunki tahlilingiz o'sha yerda. Promptdagi [n] ga haftalik haqiqiy soatingizni yozing.",
      "Jadvalga ustun qo'shing: tanitish, foyda, sotuv. Sotuvchi 2 tadan oshsa, bittasini foydaliga aylantiring.",
      "«Ssenariy ustasi» skilli bilan. Bittasi 14-darsdan tayyor, demak ikkita yangisi kerak.",
      "Har ssenariyni yangi suhbatda tekshirting. Eng past ballni tuzating va oxirgi variantini saqlang. Birini «asosiy» deb belgilang."
    ],
    err: [["Hamma g'oya bir-biriga o'xshaydi", "Har kunga boshqa ilgak turini bering: savol, raqam, xato va hokazo."], ["Reja soatga sig'mayapti", "Kadrlar sonini kamaytiring: 8 emas, 4 kadrli video ham yaxshi ishlaydi."]],
    tutor: ["So'rang: shu 7 g'oyadan qaysi birini o'zingiz oxirigacha ko'rar edingiz?", "Ko'rsating: bitta g'oyaning AI video, rasm va matn ko'rinishini.", "Diqqat: boss vazifa. Tanlangan asosiy ssenariyni birga o'qing: 6-8-bosqich shunga quriladi, zaif bo'lsa hozir qaytaring."]
  },
  16: {
    min: 90,
    result: "Bitta sahnaning 3 xil plandagi rasmi va 1 ta aniq tahrir.",
    need: "Gemini (Google akkaunt) va «Kadr prompti» skilli. Obuna shart emas.",
    teach: [
      ["6 qismli rasm prompti", "Kim yoki nima, harakati, joyi, kadri, yorug'ligi, uslubi. Prompt inglizcha yoziladi, chunki vositalar uni aniqroq tushunadi. Inglizcha bilmasangiz ham bo'ladi: siz o'zbekcha aytasiz, skill inglizchaga aylantiradi va tarjimasini ko'rsatadi.", "A young potter in a yellow scarf shapes a clay jug, old workshop in Rishtan, close-up, 50mm lens, soft morning window light from the left, warm cinematic look."],
      ["Uchta plan", "Umumiy plan (wide shot) joyni ko'rsatadi: qayerdamiz? O'rta plan (medium shot) odam va harakatni: nima qilyapti? Yirik plan (close-up) his va detalni: nimani his qilyapti? Uchalasi navbat bilan kelsa, tomoshabin chalkashmaydi va zerikmaydi.", "Umumiy: butun ustaxona, kulol kichkina. O'rta: kulol beligacha, qo'lida ko'za. Yirik: loy bosgan barmoqlar."],
      ["Yorug'lik va tahrir", "Bir xil sahna yorug'lik bilan butunlay o'zgaradi. To'rttasini yodlang: yumshoq deraza nuri, kechki oltin quyosh, orqadan tushgan nur, tungi neon. Tahrirda esa bitta narsani ayting va oxiriga qolgani o'zgarmasin deb qo'shing, aks holda yuz ham o'zgarib ketadi.", "Change the red bowl on the table to a blue patterned bowl. Keep the face, lighting, background and camera angle unchanged."]
    ],
    how: [
      "gemini.google.com ni oching va «Create image» ni tanlang. Birinchi marta foydalanish shartlariga rozilik so'raydi. Bepul limitda kuniga cheklangan son rasm chiqadi, shuning uchun avval promptni yaxshi yozing.",
      "Skillni o'rnating va asosiy ssenariyingizdan bitta sahnani o'zbekcha tasvirlang. Chiqqan inglizcha matnni Gemini'ga qo'ying.",
      "Promptda faqat plan so'zini almashtiring: wide shot, medium shot, close-up. Qolganiga tegmang. Oxiriga «vertical 9:16» qo'shing.",
      "Eng yaxshi rasmni oling va faqat yorug'lik qismini almashtiring. Kayfiyat qanday o'zgarganini bir gapda yozing.",
      "Rasm ostidagi suhbatda davom eting yoki rasmni qayta yuklang. Tahrir promptini konstruktorning «Rasm tahriri» bo'limida tuzsangiz bo'ladi."
    ],
    err: [["Rasm kvadrat chiqyapti", "«Vertical 9:16 image» deb promptning boshiga yozing yoki rasm muharririda o'lchamini almashtiring."], ["Qo'l yoki yuz buzilgan", "Qo'lni oddiyroq holatga qo'ying: «hands resting on the table». Odamni biroz uzoqroqqa oling."]],
    tutor: ["So'rang: shu xonani filmga olsangiz, birinchi kadr qanday bo'lardi?", "Ko'rsating: bitta sahnani 4 xil yorug'likda.", "Diqqat: promptlar soni emas, bittadan o'zgartirish odati muhim. 6-darsni eslating."]
  },
  17: {
    min: 100,
    result: "Uslub pasporti, qahramon varag'i va bir xil qahramonli 4 ta sahna.",
    need: "16-darsdagi rasm prompti tajribasi.",
    teach: [
      ["Uslub pasporti", "Bu 50 so'zlik inglizcha matn: ranglar, yorug'lik, linza, material va kayfiyat. Har promptning oxiriga o'zgartirmasdan qo'yiladi. Shunda 8 ta kadr bir kunda, bir kamerada olingandek chiqadi. Film yoki rassom nomini yozmang: bu ham boshqalarning haqi, ham natija beqaror bo'ladi.", "Warm ochre and deep teal palette, soft window light, gentle film grain, 35mm lens, shallow depth of field, natural skin, calm nostalgic mood."],
      ["Qahramon varag'i", "Bitta rasmda qahramonning old, yon va yarim yon ko'rinishi. Fon oddiy, kiyim bir xil. Yoniga 3 ta belgi yozing: ular uzoqdan ham taniladigan bo'lsin. Belgilar sizni qutqaradi: yuz sal o'zgarsa ham, tomoshabin sariq sharfni taniydi.", "Belgilar: sariq sharf, kalta soch, dumaloq ko'zoynak. Yomon belgi: «mehribon ko'zlar», uni AI saqlay olmaydi."],
      ["Namuna rasm", "Yangi sahna yaratayotganda qahramon varag'ini rasm qilib biriktirasiz va matnda ham belgilarini takrorlaysiz. Ikkalasi birga ishlaydi. Haqiqiy odam yuzidan foydalansangiz, yozma rozilik oling va nima uchun ishlatishingizni unga tushuntiring.", "The same woman from the reference image: yellow scarf, short hair, round glasses. She is waiting at a bus stop in the rain, medium shot."]
    ],
    how: [
      "Pinterest yoki filmlardan 5 ta kadrni ekran rasmi qilib oling. Ular bir-biriga o'xshash kayfiyatda bo'lsin. Claude'ga yuklab, tayyor promptni yuboring.",
      "Qahramonning yoshi, kasbi va 3 ta belgisini yozing. U ssenariyingizdagi asosiy odam bo'lsin.",
      "Promptda front, side and three-quarter view, plain background, same outfit so'zlari bo'lsin. Yoqqanini yuklab oling va 2027-01-qahramon.png deb saqlang.",
      "Har safar varaqni biriktiring, pasportni qo'shing, faqat joy va harakatni almashtiring. Joylar ssenariyingizdan olinsin.",
      "4 ta rasmni yonma-yon qo'ying. Belgilardan biri yo'qolgan bo'lsa, o'sha belgini promptning boshiga chiqarib, qayta yarating."
    ],
    err: [["Yuz har safar boshqacha", "Yirik planni kamaytiring, belgilarni kuchaytiring. Varaqdagi old ko'rinishni alohida kesib, uni ham biriktiring."], ["Uslub sakrab ketyapti", "Pasport har promptda so'zma-so'z bir xilmi, tekshiring. Bitta so'z ham o'zgarmasin."]],
    tutor: ["So'rang: qaysi multfilm qahramonini soyasidan ham taniysiz va nega?", "Ko'rsating: varaqsiz va varaq bilan yaratilgan 2 ta sahnani.", "Diqqat: qahramon tanish odamga o'xshab qolmaganini va rozilik masalasini so'rang."]
  },
  18: {
    min: 120,
    result: "8 kadrli raskadrovka, uni begona odam so'zsiz tushunadi.",
    need: "15-darsdagi asosiy ssenariy, 17-darsdagi pasport va qahramon, «Raskadrovka» skilli.",
    teach: [
      ["Ssenariydan kadrga", "Har gapdan so'rang: buni ko'z bilan ko'rsa bo'ladimi? «U xafa edi» ko'rinmaydi, «u xatni g'ijimladi» ko'rinadi. 30 soniyaga 6-8 kadr yetadi, har biri 3-5 soniya. Kadrda bitta fikr bo'lsin.", "Matn: «U yutqazdi, lekin tashlab ketmadi». Kadrlar: 1) singan ko'za yerda. 2) qo'l yangi loyni oladi."],
      ["Planlar ritmi", "Ketma-ket ikkita bir xil plan sakrab ketgandek ko'rinadi. Oddiy tartib: umumiy, o'rta, yirik, o'rta. Eng muhim his bor joyda eng yirik plan turadi. Qahramon chapga qarab ketayotgan bo'lsa, keyingi kadrda ham chapga ketsin.", "1 umumiy: ustaxona. 2 o'rta: kulol ishlayapti. 3 yirik: ko'za yoriladi. 4 yirik: ko'zi. 5 o'rta: qaytadan boshlaydi."],
      ["Arzon xato", "Rasm bosqichida bitta xatoni tuzatish bir necha daqiqa. Videoda o'sha xato kredit va soat. Shuning uchun bu bosqichdan shoshib o'tmang. Eng yaxshi sinov: rasmlarni izohsiz ko'rsating va odamdan voqeani aytib berishini so'rang.", "Do'stingiz «nega u birdan ko'chada?» desa, oraga eshikdan chiqayotgan kadr kerak."]
    ],
    how: [
      "Ssenariy jadvalini oling va har qatorni ko'rinadigan harakatga aylantiring. 8 tadan ko'p chiqsa, birlashtiring.",
      "Skillga uch narsani bering: ssenariy, pasport, qahramon tavsifi. Har promptda pasport to'liq turganini tekshiring.",
      "Har kadrga qahramon varag'ini biriktiring. Fayllarni kadr-01, kadr-02 deb nomlang. Bepul limit tugasa, ertaga davom eting.",
      "Google Slides'da har slaydga bitta rasm qo'ying. Ko'rsatayotganda hech narsa tushuntirmang, faqat tinglang va yozib oling.",
      "Chalkashgan joyini toping: ko'pincha oraliq kadr yetishmaydi yoki plan noto'g'ri. Keyin slaydlarni PDF qilib saqlang."
    ],
    err: [["Kadrlar bir filmdek emas", "Eng yaxshi chiqqan kadrni ham uslub namunasi qilib biriktiring va qolganini qayta yarating."], ["Odam hikoyani butunlay boshqacha tushundi", "Muammo rasmda emas, ssenariyda. Istak va to'siq ko'rinadigan bo'lsin."]],
    tutor: ["So'rang: shu 8 rasmdan bittasini olib tashlasak, hikoya buziladimi?", "Ko'rsating: mashhur reklamani to'xtatib, planlarini sanang.", "Diqqat: boss vazifa. Raskadrovkani izohsiz o'zingiz o'qing. Tushunmasangiz, qaytaring: keyingi bosqichda pul sarflanadi."]
  },
  19: {
    min: 90,
    result: "4-8 soniyalik toza bitta video kadr va kredit jurnali.",
    need: "18-darsdagi raskadrovka, Google Flow, «Veo prompti» skilli.",
    teach: [
      ["Video promptining qismlari", "Rasm promptiga ikki narsa qo'shiladi: kamera harakati va ovoz. Tartib: kamera, qahramon, bitta harakat, joy, uslub, keyin alohida qatorda ovoz. Rasmdan boshlasangiz, ko'rinishni qayta tasvirlamang: rasm uni ko'rsatib turibdi. Faqat nima qimirlaydi va kamera nima qiladi.", "Slow push-in, medium shot. The potter lifts the jug and turns it toward the window light. Warm cinematic look. Audio: birds outside, soft clay sounds."],
      ["Kamera so'zlari", "To'rttasi yetadi. Push-in: sekin yaqinlashadi, diqqatni oshiradi. Pull-back: uzoqlashadi, joyni ochadi. Tracking: yonidan ergashadi, harakat beradi. Static: qimirlamaydi, eng ishonchlisi. Ikkilansangiz, static oling, eng kam buziladi.", "Qahramon yangilik eshitdi: push-in. Yolg'iz qoldi: pull-back."],
      ["Kredit hisobi", "Veo Lite rejimida bitta urinish 10 kredit, Quality rejimida 100 kredit. Bepul akkauntda kuniga 50 kredit, demak 5 ta Lite sinov. Avval Lite'da harakat to'g'ri chiqqanini ko'ring. Lite sifati yetsa, Quality'ga umuman o'tmang. Kredit narxi o'zgarishi mumkin, yaratishdan oldin tugma yonidagi raqamga qarang.", "1-urinish: qo'l buzildi, 10 kredit. 2-urinish: harakatni soddalashtirdim, 10 kredit. Tayyor. Jami 20, Quality'da shu ikki urinish 200 bo'lardi."]
    ],
    how: [
      "labs.google/flow ga kiring va yangi loyiha oching. Kuniga 5 ta Lite sinov yetsa, obuna olmang. Yetmasa, Google AI Pro oyiga 1 000 kredit beradi. Olsangiz, faqat oylik.",
      "Raskadrovkadan eng oddiy kadrni tanlang: bitta odam, bitta harakat. Skill qayeri buzilishi mumkinligini ham aytadi.",
      "Yozish maydonidagi model nomini bosing, «Video» ni tanlang, model Veo 3.1 Lite, o'lcham 9:16, natija soni 1. Keyin promptni qo'yib yarating.",
      "Model nomini bosib, Video, keyin Frames'ni tanlang va raskadrovka rasmini birinchi kadr qilib qo'ying. Matnga faqat harakat va kamerani yozing.",
      "Google Sheets: sana, kadr, model, prompt, kredit, natija, nima o'zgartirdim. Yoqqan videoni ustiga borib, uch nuqta, Download orqali yuklab oling."
    ],
    err: [["Harakat umuman boshqa", "Promptda ikki fe'l bormi? Bittasini qoldiring. Kamera bilan qahramon bir vaqtda harakatlansa, kamerani static qiling."], ["Video 9:16 emas", "O'lchamni yaratishdan oldin tanlash kerak. Tayyor videoni kesish sifatni tushiradi."]],
    tutor: ["So'rang: bitta kadrda nechta fe'l bor?", "Ko'rsating: bir promptning bitta va uchta harakatli variantini.", "Diqqat: kredit jurnali bo'sh bo'lsa, qabul qilmang. Pulni nazorat qilish odati shu yerda paydo bo'ladi."]
  },
  20: {
    min: 100,
    result: "3 xil usulda ulangan 3 ta klip va qaysi biri qachon ishlatilishi haqida xulosa.",
    need: "Raskadrovka rasmlari, qahramon varag'i va kamida 30-60 kredit.",
    teach: [
      ["Birinchi va oxirgi kadr", "Frames to Video usulida boshlanish va tugash rasmini berasiz, oradagi harakatni Veo topadi. Eng nazoratli usul: qayerda tugashini bilasiz, demak keyingi kadr aynan shu yerdan boshlanadi. Ikki rasm juda uzoq bo'lsa, oraliq g'alati chiqadi.", "Boshi: kulol o'tiribdi. Oxiri: kulol turibdi, qo'lida ko'za. Yaxshi. Boshi: ustaxona, oxiri: tog' cho'qqisi. Yomon, orasiga kadr kerak."],
      ["Namunalardan yaratish", "Ingredients to Video usulida bir nechta rasm berasiz: qahramon, joy, buyum. Veo ularni bitta yangi sahnaga yig'adi. Yangi burchak yoki yangi joy kerak bo'lganda ishlatiladi. Har namuna nima ekanini matnda ayting.", "The woman from image 1 walks into the workshop from image 2 holding the jug from image 3."],
      ["Davom ettirish", "Extend usuli tayyor klipning oxirgi soniyasidan boshlab davom ettiradi. 8 soniyaga sig'magan bitta uzun harakat uchun yaxshi. Hozir uni Veo 3.1 Lite bajaradi. Ko'p marta davom ettirsangiz, sifat va yuz sekin-asta buziladi, shuning uchun 1-2 martadan oshirmang.", "Klip: u ko'chada ketyapti. Davomi: u eshik oldida to'xtaydi. Uchinchi davomdan ko'ra yangi kadr yaxshiroq."]
    ],
    how: [
      "Model nomi, Video, Frames. Start va End o'rniga ikki qo'shni rasmni qo'ying. Matnda faqat o'tishni yozing.",
      "Model nomi, Video, Ingredients. Rasmlarni sudrab tashlang yoki @ yozib, loyihadagi faylni tanlang. Bu usul 8 soniyalik klip beradi.",
      "Kerakli klipni ochib, Extend'ni tanlang va keyin nima bo'lishini bitta gapda yozing.",
      "Ikki klipni yonma-yon to'xtatib qo'ying: birinchisining oxirgi kadri, ikkinchisining birinchi kadri. Kiyim, qaysi qo'lida nima, soya tomoni, yurish yo'nalishi bir xilmi?",
      "Uch qatorli jadval: usul, qachon yaxshi, qachon yomon. Keyin kliplarni Flow'da «Add to Scene» bilan sahnaga qo'shib, bitta fayl qilib yuklab oling."
    ],
    err: [["O'tishda odam erib, boshqa shaklga kirdi", "Ikki rasm orasidagi farq katta. Oraliq rasm yarating va ikki klipga bo'ling."], ["Extend tugmasi ishlamayapti", "Klip aynan Flow'da Veo bilan yaratilganini va 8 soniyali ekanini tekshiring. Bo'lmasa, oxirgi kadrini rasm qilib, Frames bilan davom ettiring."]],
    tutor: ["So'rang: qaysi filmda kadrlar orasidagi xatoni sezgansiz?", "Ko'rsating: ikki klipning tutashgan joyini sekinlashtirib.", "Diqqat: o'quvchi usulni tasodifan emas, sababi bilan tanlasin. «Nega aynan Frames?» deb so'rang."]
  },
  21: {
    min: 150,
    result: "20-30 soniyalik uzluksiz AI sahna va reja bilan solishtirilgan kredit hisobi.",
    need: "19 va 20-darslar, raskadrovka, Google AI Pro yoki bir necha kunlik bepul kredit.",
    teach: [
      ["Avval jadval, keyin tugma", "Professional prodyuser yaratish tugmasidan oldin hisoblaydi. Har kadrga usul, urinishlar soni va kredit yozasiz, 20 foizini zaxiraga olib qo'yasiz. Jadval bo'lmasa, birinchi qiyin kadr butun byudjetni yeydi.", "5 kadr, har biriga 3 ta Lite urinish: 5 x 3 x 10 = 150 kredit. Zaxira bilan 180. Bepul akkauntda bu 4 kunlik ish."],
      ["Uch urinish qoidasi", "Kadr 3 urinishda chiqmasa, to'rtinchisi ham chiqmaydi, chunki muammo omadda emas, kadrda. Shunda uch yo'l bor: harakatni soddalashtirish, planni almashtirish yoki bu fikrni boshqa kadr bilan aytish.", "Ko'zani otib-tutish chiqmadi. O'rniga: yirik planda ko'za stolga qo'yiladi. Ma'no bir xil, risk yo'q."],
      ["Butun sahnani ko'ring", "Kadrlarni alohida baholasangiz, har birini mukammal qilgingiz keladi. Hammasini ketma-ket qo'yib ko'ring: ko'p mayda kamchilik harakatda sezilmaydi, ba'zi chiroyli kadr esa hikoyaga kerak emas ekan. Ovoz va montaj ham hali oldinda.", "Uchinchi kadr eng chiroyli, lekin hikoyani to'xtatyapti. Uni olib tashlab, portfolioga rasm qilib qo'ying."]
    ],
    how: [
      "Raskadrovkadagi 8 kadrdan hikoyani ushlab turadigan 4-5 tasini tanlang. Tayyor prompt jadvalni hisoblab beradi, [n] larni to'ldiring.",
      "Osonidan emas, eng qiyin kadrdan boshlang: chiqmasa, rejani erta o'zgartirasiz. Lite sifati yetarli bo'lsa, qayta qilmang.",
      "Flow'da «Add to Scene» bilan yig'ing yoki CapCut'da ketma-ket qo'ying. Hozircha musiqa va effekt qo'shmang.",
      "Ovozini o'chirib, telefonda ko'ring. Ko'zingiz qayerda «qoqilsa», o'sha tutashuv yomon.",
      "Jurnaldan jami kreditni chiqaring. Farq katta bo'lsa, qaysi kadr ko'p yeganini va sababini yozing. Bu raqam keyin narx qo'yishda kerak bo'ladi."
    ],
    err: [["Kredit yarim yo'lda tugadi", "Qo'shimcha kredit sotib olmang. Bepul kredit har kuni yangilanadi, yoki bitta kadrni harakatsiz rasm bilan almashtiring."], ["Qahramon 4-kadrda boshqa odamga aylandi", "Uni boshidan yozmang, qahramon varag'i bilan Ingredients usulida qayta yarating."]],
    tutor: ["So'rang: qaysi kadrdan voz kechdingiz va nega?", "Ko'rsating: o'quvchining kredit jadvalini hisoblagichga qo'yib, tannarxni chiqaring.", "Diqqat: boss vazifa. Avval ovozsiz butunligicha ko'ring, keyin bitta eng muhim tuzatishni ayting, beshtasini emas."]
  }
};

// public/matn3.js
var matn3_default = {
  22: {
    min: 85,
    result: "30 soniyalik tabiiy o'zbekcha ovoz, 1 ta musiqa va 3 ta effekt.",
    need: "Asosiy ssenariyingiz, ElevenLabs akkaunt, «Ovoz matni» skilli.",
    teach: [
      ["Matnni quloq uchun yozish", "AI ovoz yozilganini o'qiydi, siz nazarda tutganingizni emas. Shuning uchun raqamni so'z bilan, qisqartmani to'liq, begona nomni eshitilishiga qarab yozasiz. Gap 12 so'zdan oshmasin. Vergul qisqa, nuqta uzunroq nafas beradi.", "«2027 y. 15% chegirma» o'rniga «Ikki ming yigirma yettinchi yil. O'n besh foiz chegirma»."],
      ["Kayfiyatni boshqarish", "Eleven v3 modeli o'zbek tilini qo'llaydi va kvadrat qavsdagi belgilarni tushunadi: [pause], [whispers], [laughs], [sighs]. Ular aytilmaydi, faqat ohangni o'zgartiradi. Barqarorlik (Stability) sozlamasi uch xil: Creative eng jonli, Natural o'rtacha, Robust eng tekis. Belgilar yaxshi ishlashi uchun Creative yoki Natural tanlang.", "«Men uni kutgandim. [pause] [whispers] U kelmadi.»"],
      ["Rozilik va huquq", "Ovoz yuz bilan teng: egasining yozma ruxsatisiz nusxalanmaydi. Mashhur odamning ovoziga o'xshatish ham mumkin emas. Bepul tarifda tijorat uchun ruxsat yo'q, demak mijozga ishlasangiz, Starter kerak. O'rganayotganda bepuli yetadi.", "Rozilik xati: kimning ovozi, qaysi loyiha uchun, qancha muddatga, qachon o'chiriladi va imzo."]
    ],
    how: [
      "Skillga ssenariyning «matn» ustunini bering. U xavfli so'zlar jadvalini ham chiqaradi. O'zingiz ovoz chiqarib o'qib, qiyin so'zlarni belgilang.",
      "elevenlabs.io da Text to Speech bo'limini oching, modelni Eleven v3 qiling. Uch xil ovozga bir xil 2 gapni o'qiting. O' va g', q va x tovushlarini diqqat bilan eshiting.",
      "Mashq va kurs vazifasi uchun shart emas. Mijoz ishi yoki reklama bo'lsa, Starter oling va Asboblar bo'limida belgilang.",
      "Bir gapni belgisiz, [pause] bilan va [whispers] yoki [excited] bilan o'qiting. Yoqqaniga qarab butun matnni 2-3 bo'lakda yarating: uzun matnda bitta xato bo'lsa, hammasini qayta qilmaysiz.",
      "Sound Effects bo'limida inglizcha tasvirlang: «soft clay pot placed on wooden table». Musiqa uchun kayfiyat va tezlikni ayting: «calm, warm, no vocals, 30 seconds». Fayllarni 4-Ovozlar papkasiga soling."
    ],
    err: [["So'z noto'g'ri o'qildi", "Uni eshitilishiga yaqin yozing yoki bo'g'inga ajrating. Bo'lmasa, sinonimiga almashtiring."], ["Ovoz robotga o'xshaydi", "Gaplarni qisqartiring, barqarorlikni Creative qiling va bir gapni 3 marta yaratib, eng jonlisini oling."]],
    tutor: ["So'rang: qaysi diktorning ovozi sizga ishonchli eshitiladi?", "Ko'rsating: bir gapni belgisiz va belgi bilan.", "Diqqat: o'zingiz ko'zingizni yumib eshiting. Tushunarsiz so'z bo'lsa, qaytaring."]
  },
  23: {
    min: 90,
    result: "Ritmga tushgan, subtitrli 15 soniyalik parcha: montajdan oldin va keyin.",
    need: "Kompyuterda CapCut, 21-darsdagi sahna va 22-darsdagi ovoz.",
    teach: [
      ["Avval ovoz", "Ovoz videoning suyagi. Uni birinchi qo'ysangiz, har kadr qancha turishi o'zidan chiqadi: gap tugadi, kadr almashdi. Tasvirdan boshlasangiz, keyin ovozni cho'zib yoki siqib qo'yasiz va bu darhol eshitiladi.", "«Bu ko'za uch avlodni ko'rgan» 3 soniya. Demak shu gapga bitta 3 soniyalik kadr."],
      ["Kesish va ritm", "Harakat eng qiziq joyida kesing, tugaganida emas. Qisqa videoda bitta kadr 2-4 soniya turadi. Bitta oson hiyla bor: keyingi gapning ovozini tasvirdan yarim soniya oldin boshlang. Kesish yumshoq bo'ladi, tomoshabin sezmaydi. Buni J kesish deyishadi, teskarisi L kesish.", "Ekranda hali ko'za, ovozda esa «Kulol esa...» boshlanadi. Yarim soniyadan keyin kulol ko'rinadi."],
      ["Subtitr va ovoz balandligi", "Ko'pchilik ovozsiz boshlaydi, shuning uchun subtitr shart. Bir qatorda 3-5 so'z, yirik harf, ekranning o'rtasidan sal pastda. Eng pastga qo'ymang, u yerni Instagram yozuvlari yopadi. Musiqa gap ostida zo'rg'a eshitilsin.", "Ovoz 100%, musiqa 15-20%, effektlar 30-40%. Telefon karnayida tekshiring, quloqchinda emas."]
    ],
    how: [
      "CapCut'da yangi loyiha oching. Ko'rish oynasi yonidagi Ratio'dan 9:16 ni tanlang. Import orqali hamma faylni kiriting.",
      "Ovoz faylini vaqt chizig'iga tashlang. Keyin kadrlarni ustiga qo'yib, har birini gap tugagan joyda Split bilan kesing (Ctrl + B, Mac'da Cmd + B).",
      "Ovoz bo'lagini Split bilan ajrating va keyingi gapni chapga yarim soniya suring. Tasvirga tegmang.",
      "Musiqani tanlang va o'ng tomondagi Volume'ni pasaytiring. Effektlarni aynan harakat bo'lgan kadrga qo'ying: qadam, eshik, ko'za.",
      "Text bo'limidan matn qo'shing. Avtomatik subtitr o'zbekchani tanimasligi mumkin, shunda tayyor matnni Claude'da qatorlarga bo'lib, qo'lda qo'ying. Oxirida Export: 1080p, MP4."
    ],
    err: [["Saqlashda Pro so'rayapti", "Pullik effekt yoki shrift ishlatilgan. «Pro» belgisi borlarini topib, bepuliga almashtiring."], ["Veo bergan ovoz xalaqit beryapti", "Kadrni tanlab, Volume'ni 0 qiling yoki faqat fon tovushi kerak bo'lsa, 20% qoldiring."]],
    tutor: ["So'rang: shu parchani ovozsiz ko'rsangiz, ma'nosi qoladimi?", "Ko'rsating: bir kesishni oddiy va J kesish bilan.", "Diqqat: imlo xatosini o'zingiz ham tekshiring, ayniqsa o' va g' harflarini."]
  },
  24: {
    min: 150,
    result: "30-45 soniyalik, odamlarga ko'rsatsa bo'ladigan birinchi to'liq Reels.",
    need: "21-darsdagi sahna, 22-darsdagi ovoz, 23-darsdagi CapCut loyihasi.",
    teach: [
      ["Tayyor degani nima", "Havaskor ishni 90 foizga olib borib tashlaydi, professional 100 foizga yetkazadi. Oxirgi 10 foiz: birinchi soniya, ovoz balandligi, subtitr imlosi, oxirgi kadr va saqlash sifati. Tomoshabin aynan shularni sezadi.", "Oxirgi kadr 1 soniya uzunroq tursin, birdan uzilmasin. Oxirida bitta harakatga chaqiring, uchtasiga emas."],
      ["Fikrni to'g'ri so'rash", "«Yoqdimi?» desangiz, hamma «ha» deydi. Uch savol bering: qaysi soniyada zerikding? Nima haqida ekan? Keyin nima qilging keldi? Himoya qilmang, faqat yozing. Uch kishidan ikkitasi bir joyni aytsa, muammo o'sha yerda.", "«12-soniyada zerikdim», «o'rtasi cho'zildi». Ikkalasi bitta muammo: 10-14-soniyani kesing."],
      ["AI belgisi", "Tomoshabin haqiqiy deb o'ylashi mumkin bo'lgan AI videoga belgi qo'yiladi. Instagram'da joylashda AI belgisini yoqish joyi bor. Bu sizni kamsitmaydi, aksincha, mijoz sizning halolligingizni ko'radi.", "Oxirgi kadrda yoki tavsifda: «AI yordamida yaratilgan»."]
    ],
    how: [
      "23-darsdagi loyihani davom ettiring. 30 soniyaga yetmasa, yangi video yaratmang: raskadrovkadagi rasmlarga CapCut'da sekin yaqinlashish qo'shsangiz, ular ham kadr bo'ladi.",
      "Skillga ssenariy, subtitr matni va kadrlar ro'yxatini bering. U videoning o'zini ko'rmaydi, buni unutmang.",
      "Sohangizdan 1 kishi, oddiy tomoshabindan 2 kishi oling. Telefonda, bir marta ko'rsating.",
      "Tayyor promptga uchala fikrni qo'ying. Bitta tuzatish qiling va faqat o'sha joyni qayta ko'ring.",
      "Export: 1080p, 30 kadr, MP4. Fayl nomi: 2027-02-kulol-reels-v3.mp4. Drive'dagi 5-Tayyor ishlar papkasiga soling."
    ],
    err: [["Fayl 300 MB dan katta", "Sifatni emas, uzunlikni tekshiring: 45 soniyalik 1080p video odatda 100 MB dan kichik bo'ladi. Bo'lmasa, Drive havolasini qo'ying."], ["Hamma har xil gapirdi", "Unda ssenariy maqsadini eslang va o'sha maqsadga eng yaqin fikrni oling."]],
    tutor: ["So'rang: qaysi 3 soniyadan eng ko'p faxrlanasiz?", "Ko'rsating: 7-haftadagi ovozsiz sahna va bugungi Reels'ni yonma-yon.", "Diqqat: boss vazifa, 2-oy yakuni. Shu ishni birga Instagram yoki Telegram'ga joylab, nishonlang."]
  },
  25: {
    min: 90,
    result: "Bitta kadrning 3 xil kamera harakati va 2-3 modelni solishtirgan jadval.",
    need: "Raskadrovkadan bitta kuchli rasm va 9-bosqichda qiladigan videolar ro'yxati.",
    teach: [
      ["Higgsfield nima uchun", "Veo sizda bor, u ko'p ishni qiladi. Higgsfield ikki holatda kerak: tayyor murakkab kamera harakati kerak bo'lsa yoki Veo aynan shu kadrda yaxshi ishlamasa. U yerda Kling, Seedance va boshqa modellar bitta kreditda, shuning uchun alohida obunalar kerak emas.", "Mahsulot atrofida silliq aylanish: Higgsfield'dagi tayyor harakat. Oddiy gapirayotgan odam: Veo yetadi."],
      ["Harakat ma'no beradi", "Kamera bezak emas, u his uyg'otadi. Yaqinlashish: bu muhim. Aylanish: bu ajoyib buyum. Ko'tarilish: katta joy, erkinlik. Orqaga ketish: yolg'izlik yoki yakun. Har kadrga murakkab harakat qo'ysangiz, tomoshabin charchaydi: 5 kadrdan bittasi yetadi.", "Soat reklamasi: 3 ta tinch kadr, bitta aylanish, yakunda tinch kadr."],
      ["Bir oylik obuna taktikasi", "Avval hamma prompt va rasmni tayyorlaysiz, keyin obuna olasiz. Obuna kreditlari to'langan oy tugashi bilan yonib ketadi, shuning uchun bo'sh kun qimmat. Olgan kuni avtomatik uzaytirishni o'chirsangiz ham, oy oxirigacha foydalanaverasiz.", "Dushanba: 12 ta rasm va prompt tayyor. Seshanba: obuna. 3 hafta ichida 9-bosqich va film kadrlari qilinadi."]
    ],
    how: [
      "9 va 10-bosqich uchun kerakli kadrlarni yozing: qaysi videoga, qanday harakat. Ro'yxat 10 tadan kam bo'lsa, hali olmang, yana bir hafta Veo bilan ishlang.",
      "Manage Account, Subscription, Plan Settings, Manage Subscription, keyin Cancel Subscription. Nomlari biroz farq qilishi mumkin. Tasdiqlash xati pochtaga kelganini tekshiring.",
      "Video, Create Video bo'limida rasmni yuklang va kamera harakatlari ro'yxatidan tanlang: dolly in, orbit, crane up. Promptda faqat qahramon nima qilishini yozing, kamerani tayyor harakat boshqaradi.",
      "Rasm va promptni o'zgartirmang, faqat modelni almashtiring. Shunda solishtirish halol bo'ladi. Yaratishdan oldin tugmadagi kredit sonini yozib oling.",
      "Har modelga 1 dan 5 gacha ball. Oxirida bitta gaplik xulosa: «Yuz uchun ..., mahsulot uchun ..., tez harakat uchun ...»."
    ],
    err: [["Harakat juda keskin", "Kuchini pasaytiring yoki boshqa tayyor harakat oling. Asosiy obyekt kadr markazida bo'lsa, natija silliqroq."], ["Kredit tez ketyapti", "Eng qisqa davomiylik va past sifatda sinang, faqat yakuniysini yuqori sifatda qiling."]],
    tutor: ["So'rang: shu kadrda kamera qimirlamasa, nima yo'qoladi?", "Ko'rsating: bitta rasmning tinch va aylanma variantini.", "Diqqat: avtomatik uzaytirish o'chirilgan ekran rasmini so'rang."]
  },
  26: {
    min: 110,
    result: "Operator tushunadigan bir sahifali topshiriq va AI bilan boyitilgan bitta aralash kadr.",
    need: "Tanish kichik biznes egasining ruxsati va «Operator topshirig'i» skilli.",
    teach: [
      ["Reklamaning uch savoli", "Bu nima? Menga foydasi nima? Hozir nima qilay? 20 soniyada shu uchta savolga javob bo'lishi kerak. Birinchi 3 soniya muammo yoki natija, o'rtasi yechim, oxiri bitta aniq chaqiriq. Berilmagan va'dani yozmang: «100% natija» degan gap mijozni ham, sizni ham javobgarlikka tortadi.", "0-3 s: singan telefon ekrani. 3-14 s: usta 40 daqiqada almashtiradi. 14-20 s: manzil va «bugun kelsangiz, bugun olib ketasiz»."],
      ["Nima AI, nima haqiqiy", "Haqiqiy bo'lishi shart: mahsulotning o'zi, usta, joy, mijoz yuzi. AI qilsa bo'ladi: kayfiyat kadrlari, fon, o'tish, xayoliy sahna, grafika. Xaridor sotib oladigan narsani AI bilan chiroyli qilib o'zgartirmang, bu aldash. Haqiqiy kadrni operator oladi, siz esa rejissyorsiz.", "Tort reklamasi: tortning o'zi haqiqiy kadr. Un bo'roni ichidan chiqayotgan logotip: AI."],
      ["Operator bilan til topish", "Operator kunbay ishlaydi, shuning uchun noaniqlik qimmat. Bir sahifada bo'lsin: kadrlar jadvali, format 9:16, 4K, har kadrdan 3 dubl, material qachon va qanday beriladi. AI bilan ishlash uchun ikki maxsus iltimos: toza fonli kadr va kamera qimirlamagan kadr.", "«Kadr 3: qo'l tortni kesadi, yirik plan, 5 soniya, tripodda, chapdan yorug'lik. Maqsad: ichidagi qatlam ko'rinsin»."]
    ],
    how: [
      "Tanish do'kon yoki usta yaxshi. Ochiq ayting: «O'quv ishim, bepul, roziligingizsiz hech qayerga qo'ymayman». Javobini yozma oling, Telegram xabari ham bo'ladi.",
      "Egasidan 3 narsani so'rang: eng ko'p nima so'rashadi, nimasi boshqalardan farq qiladi, kimga sotadi? Javoblarini ssenariy skilliga bering.",
      "Jadvalga ustun qo'shing: «haqiqiy» yoki «AI». Shubhalansangiz, haqiqiy deb yozing.",
      "Skill natijasini AI bilmaydigan odamga o'qiting. U savol bersa, o'sha joy aniq emas. Oxirgi variantini PDF qiling.",
      "Biznes egasidan bitta tayyor videosini so'rang yoki telefonda bitta oddiy kadr olib bering, desin. CapCut'da unga AI fon yoki o'tish kadri qo'shing."
    ],
    err: [["Biznes egasi AI'dan xavotirda", "Mahsulot o'zgarmasligini va joylashdan oldin ko'rsatishingizni ayting. Rozi bo'lmasa, boshqasini tanlang."], ["Aralash kadr ajralib turibdi", "CapCut'da rang va yorug'likni bir-biriga yaqinlashtiring, ikkalasiga bir xil filtr va ozgina don (grain) qo'shing."]],
    tutor: ["So'rang: shu topshiriq bilan operator sizga bitta ham savol bermay ishlay oladimi?", "Ko'rsating: noaniq topshiriq sabab qayta syomka qancha turishini hisoblab bering.", "Diqqat: biznes egasining roziligini ko'ring. Kursda operator yollash shart emasligini eslating."]
  },
  27: {
    min: 180,
    result: "Bir-biridan aniq farq qiladigan 3 ta 15-20 soniyalik video.",
    need: "25-darsdagi model jadvali va qolgan kreditlar hisobi.",
    teach: [
      ["Janr bu qoidalar to'plami", "Har tur o'z qoidasi bilan tanildi. UGC: telefonda olingandek, odam kameraga gapiradi, kamera sal qimirlaydi. Multfilm: yorqin rang, katta his, sodda fon. Treyler: qorong'i, sekin boshlanib tezlashadi, oxirida nom. Tushuntiruvchi: bitta fikr, bitta kadr, ovoz yetaklaydi.", "Bir xil kofe. UGC: «Uch kundan beri faqat shuni ichyapman». Treyler: tun, bug', «Yanvarda... uyg'oning»."],
      ["Namunadan qoida chiqarish", "Yangi janr kelsa, qo'rqmang. 3 ta yaxshi namuna topasiz va har birida beshta narsani yozasiz: tempi, planlari, ovozi, rangi, yakuni. Uchalasida takrorlangani qoida. Bu 20 daqiqalik ish mijoz aytgan har qanday turni qila olishingizni beradi.", "3 ta UGC namunada: birinchi so'z «men» yoki «rosti», kesishlar tez, musiqa yo'q. Mana qoidalar."],
      ["Tez ishlab chiqarish", "Bu boss sifat emas, tezlik sinovi ham. Bitta mavzu olib, uni 3 janrda qilsangiz, qahramon va joy tayyor bo'ladi va kredit tejaladi. Har videoga eng ko'pi 5 soat bering, tugamasa ham to'xtang va borini montaj qiling.", "Mavzu: kulol. 1) Multfilm. 2) Treyler. 3) Mahsulot reklamasi. Uchalasida bir ustaxona, bir qahramon."]
    ],
    how: [
      "Uchtasi har xil ko'nikma talab qilsin: masalan bitta gapiradigan (UGC), bitta kinodek (treyler), bitta sotadigan (reklama). Soxta mijoz fikri yozmang: UGC'da o'ylab topilgan qahramon ekani bilinsin.",
      "Instagram yoki TikTok'da janr nomini qidiring. Tayyor promptga namunalar tavsifini yozing, havola yetarli emas, Claude videoni ko'ra olmaydi.",
      "Har biri 3-4 kadr. Kredit jadvalini uchalasiga bo'ling va 20 foiz zaxira qoldiring.",
      "Navbat bilan: birinchisini tugatmay ikkinchisini boshlamang. Ovoz va subtitrni 23-darsdagi tartibda qiling.",
      "Portfolio uchun mezon: 3 soniyada janri bilinadimi va mijozga ko'rsatishga uyalmaysizmi?"
    ],
    err: [["Uchalasi bir xil ko'rinadi", "Uslub pasportini har janr uchun alohida yozing: rang va yorug'likdan boshlang."], ["Vaqt yetmayapti", "Kadrlar sonini 3 taga tushiring. Uchta tugagan sodda ish bitta chala chiroyli ishdan yaxshi."]],
    tutor: ["So'rang: mijoz «menga boshqacha video kerak» desa, birinchi savolingiz nima bo'ladi?", "Ko'rsating: bitta mahsulotning ikki janrdagi reklamasini.", "Diqqat: boss vazifa. Ovozsiz ko'rib, janrini o'zingiz toping. Topolmasangiz, qaytaring."]
  },
  28: {
    min: 100,
    result: "Portfolio kanali va mijozga o'zi javob berib, sizga xabar beradigan bot.",
    need: "Telegram, 3 ta tayyor ish va bepul Make akkaunti.",
    teach: [
      ["Kanal va bot vazifasi", "Kanal vitrina: ishlaringiz turadi. Bot sotuvchi: kechasi soat 2 da yozgan odamga ham darrov javob beradi, ishlaringizni ko'rsatadi va sizga xabar yetkazadi. Tez javob olgan mijoz kamroq ketib qoladi. Kod yozilmaydi, bloklarni ulaysiz.", "Mijoz: «Salom, narxi qancha?». Bot: «Salom! Ishlarim: havola. Narx videoning uzunligiga bog'liq. Nima uchun kerakligini yozing, bugun javob beraman»."],
      ["Token nima", "Token bu botning paroli: uzun raqam va harflar. Kimda bo'lsa, bot nomidan yoza oladi. Uni faqat Make'ga qo'yasiz. Ekran rasmida ko'rinib qolsa yoki Claude'ga yuborib qo'ysangiz, BotFather'da /revoke buyrug'i bilan yangilang.", "Xavfli: xato chiqqanda butun oynani rasmga olib yuborish. Avval token turgan joyni yopib qo'ying."],
      ["Avtomatika mantig'i", "Har avtomatika ikki qismdan iborat: qachon va nima qil. Bizda: qachon botga xabar kelsa, birinchi yuborgan odamga javob ber, ikkinchi xabarni menga uzat. Make'da har qism bitta doira bo'lib ko'rinadi. Bepul tarifda oyiga 1 000 kredit bor, bitta mijoz xabari taxminan 3 tasini oladi.", "Watch Updates, keyin Send a Text Message or a Reply, keyin Forward a Message."]
    ],
    how: [
      "Telegram'da yangi kanal oching, ochiq (public) qiling va qisqa nom bering. Uchta eng yaxshi ishingizni joylang, har biriga bitta gap: nima maqsadda, qaysi vositalar bilan.",
      "@BotFather'ga /newbot yozing. Avval ko'rinadigan nomni, keyin bot bilan tugaydigan manzilni so'raydi. U bergan tokenni nusxalang.",
      "Make'da yangi scenario oching, + ni bosib Telegram Bot, «Watch Updates» ni tanlang. Webhook qo'shib, tokenni qo'ying va saqlang. «Run once» ni bosib, botingizga «salom» deb yozing. Make'da xabar ko'rinsa, ulandi. Undagi Chat ID raqamini yozib oling: bu sizning raqamingiz.",
      "Yoniga Telegram Bot, «Send a Text Message or a Reply» qo'shing. Chat ID ga birinchi blokdagi Chat ID ni tanlang, matnga javobni yozing. Keyin «Forward a Message» qo'shing: qayerga maydoniga o'zingizning Chat ID raqamingizni, qayerdan va xabar raqamiga birinchi blokdagilarni qo'ying. Scenario'ni yoqib qo'ying.",
      "Do'stingiz yozganda ikki narsa bo'lishi kerak: unga javob boradi, sizga uning xabari keladi. Keyin bot manzilini kanal tavsifiga va Instagram bio'ga qo'ying."
    ],
    err: [["Bot jim turibdi", "Scenario yoqilganini tekshiring. Yoqilgan bo'lsa, History bo'limidagi oxirgi xatoni token ko'rinmaydigan qilib Claude'ga ko'rsating."], ["Xabar menga kelmayapti", "Avval o'zingiz botga /start yozgan bo'lishingiz kerak. Bot birinchi bo'lib yoza olmaydi."]],
    tutor: ["So'rang: mijoz yozganda odatda qancha vaqtda javob berasiz?", "Ko'rsating: botni o'zingizning telefoningizdan sinab bering.", "Diqqat: ekran rasmida token yo'qligini tekshiring. Bo'lsa, darhol yangilating."]
  },
  29: {
    min: 120,
    result: "Portfolio sahifasi, 3 ta narxli paket va 3 ta biznesga yuborilgan taklif.",
    need: "5 ta eng yaxshi ish, 11-darsdagi hisoblagich va «Mijoz taklifi» skilli.",
    teach: [
      ["Portfolio nima ko'rsatadi", "Mijoz chiroyli videoni emas, o'z muammosining yechimini qidiradi. Har ish tagiga uch qator yozing: vazifa nima edi, nima qildingiz, natija. O'quv ishi bo'lsa, shunday deb yozing. Yolg'on mijoz bitta savolda ochiladi, rost o'quv ishi esa hech qachon.", "«Kulol, 35 soniya. Vazifa: qo'l mehnatini his qildirish. AI rasm, Veo, ovoz va montaj: o'zim. O'quv loyihasi»."],
      ["Narx formulasi", "Tannarx = kreditlar + soatingiz x soatbay narx + operator (kerak bo'lsa). Narx = tannarx + foyda. Ko'pchilik boshlovchi soatini hisoblamaydi va bir oydan keyin tashlab ketadi. Tuzatishlar sonini yozing: 2 ta bepul, keyingisi alohida haq.", "6 soat x $8 = $48. Kredit $5. Tannarx $53. 30% foyda bilan taxminan $70. Operator bir kunga $60 bo'lsa, u alohida qatorda turadi. Raqamlar misol, o'zingiznikini qo'ying."],
      ["Halol murojaat", "Yaxshi xat qisqa va aynan shu biznes haqida bo'ladi: ko'rgan bitta aniq narsangiz, bitta foydali g'oya va bitta oson savol. Hammaga bir xil nusxa yubormang. Rad javobi va jimlik normal: 10 ta xatdan 1-2 javob ham yaxshi boshlanish.", "«Salom! Sahifangizdagi qozon videosida birinchi 4 soniya faqat logotip turibdi. Shu videoni taom bug'i bilan boshlasangiz, odam to'xtaydi. 15 soniyalik variantini ko'rsatsam maylimi?»"]
    ],
    how: [
      "Claude'dan artefakt qilib portfolio sahifasi so'rang: ism, bir gaplik tavsif, 5 ta ish kartasi, paketlar, bot havolasi. Videolar uchun Drive yoki Instagram havolasini qo'ying. Sahifani ulashganda uni havolasi bor hamma ko'rishini yodda tuting.",
      "24-darsdagi Reels'ni misol qiling: jurnaldan kredit, xotiradan soat. Soatbay narxingizni o'zingiz belgilang.",
      "Kichik: 1 ta 15 soniyalik AI video. O'rta: 4 ta Reels bir oyda. Katta: reklama, operator bilan. Har birida nima kirmasligi ham yozilsin.",
      "13-darsdagi tahlilingizdan 5 ta mahalliy biznesni tanlang. Har birining oxirgi videosini ko'rib, bitta aniq narsani yozib oling, shundan keyin skillga bering.",
      "Yuborishdan oldin o'zingizga o'qing: men shuni olsam, javob berarmidim? Jadval: biznes, sana, javob, keyingi qadam. 3 kundan keyin bitta muloyim eslatma, undan ortiq yozmang."
    ],
    err: [["Narx aytishga uyalyapman", "Hisobni ko'rsating: «6 soat ish va kreditlar». Raqam sizdan emas, hisobdan chiqadi."], ["Mijoz bepul namuna so'radi", "Bitta rasm yoki 5 soniyalik parcha bering, butun videoni emas."]],
    tutor: ["So'rang: bir soatingiz qancha turadi va nega?", "Ko'rsating: yaxshi va yomon murojaatni yonma-yon.", "Diqqat: xatlar yuborilishidan oldin bittasini birga o'qing. Va'da va raqamlar rost bo'lsin."]
  },
  30: {
    min: 600,
    result: "60-90 soniyalik o'z filmingiz, himoya va keyingi 3 oylik reja.",
    need: "Hamma vositalar, qolgan kreditlar hisobi. Uch hafta vaqt.",
    teach: [
      ["Uch haftaning taqsimoti", "1-hafta: g'oya, ssenariy, raskadrovka va kredit jadvali. 2-hafta: hamma kadr. 3-hafta: ovoz, montaj, fikr olish, premyera. Har hafta oxirida o'qituvchiga ko'rsatasiz. Birinchi haftada shoshilsangiz, ikkinchi haftada kredit bilan to'laysiz.", "1-hafta juma: raskadrovka tayyor. 2-hafta juma: qo'pol yig'ma. 3-hafta payshanba: tayyor film."],
      ["Kichik hikoya, kuchli film", "60 soniyaga bitta qahramon, bitta joy va bitta o'zgarish sig'adi. O'zingiz bilgan narsani oling: buvingiz, mahallangiz, birinchi ishingiz. Hamma ko'rgan kosmos va robotdan ko'ra o'zbek hovlisidagi bitta voqea esda qoladi.", "Bola buvisining eski radiosini tuzatadi. Istak: buvisi qo'shiq eshitsin. To'siq: detal yo'q. O'zgarish: radio jim, lekin bola o'zi kuylaydi."],
      ["Himoya", "7 daqiqa: film, keyin to'rt savolga javob. Vazifa nima edi? Eng qiyin qaror nima bo'ldi? Nimada xato qildingiz? Qancha vaqt va pul ketdi? Bu mijoz bilan gaplashishning mashqi: ishingizni sababi bilan tushuntira oladigan odamga ko'proq ishonishadi.", "«7-kadr chiqmadi, 40 kredit ketdi. Uni ovoz bilan aytdim: eshik tovushi va qorong'i ekran. Kuchliroq chiqdi»."]
    ],
    how: [
      "3 ta g'oya yozing, har biriga istak, to'siq, o'zgarish. O'qituvchi bilan bittasini tanlang. Keyin 14 va 18-darsdagi tartib bilan ssenariy va raskadrovka.",
      "Tayyor prompt jadvalni tuzadi. Bepul kunlik kreditni ham hisobga oling: 10 kunda 500 kredit. Jadval tasdiqlanmaguncha bitta ham video yaratmang.",
      "Eng qiyin 3 kadrdan boshlang. Uch urinish qoidasi amal qiladi. Avval ovoz, keyin montaj, 23-darsdagi tartib.",
      "Oxirgi 3-4 soniya: film nomi, ismingiz, «AI yordamida yaratilgan», vositalar, yordam berganlar.",
      "Oilangiz, do'stlaringiz yoki biznes egasini chaqiring. Filmni bir marta to'xtatmay ko'rsating, keyin himoya.",
      "3-darsdagi rejani oching: nima bajarildi? Yangi rejada uch raqam bo'lsin: oyiga nechta video, nechta taklif, qancha daromad maqsadi. Kerak bo'lmagan obunalarni to'xtating."
    ],
    err: [["Film 2 daqiqadan oshib ketdi", "Eng yaxshi emas, eng kerakli kadrlarni qoldiring. Har kadrga: olib tashlasam, hikoya tushunarsiz bo'ladimi?"], ["Kredit yetmayapti", "4-5 kadrni harakatsiz rasmga sekin yaqinlashish bilan qiling. Ko'p kuchli filmda ham tinch kadrlar bor."]],
    tutor: ["So'rang: bu filmni sizdan boshqa odam qila olarmidi?", "Ko'rsating: 1-darsdagi papka rasmi va bugungi filmni ketma-ket.", "Diqqat: oxirgi boss. Har juma nazorat qiling, oxirgi kunga qoldirmang. Himoyadan keyin keyingi 3 oylik rejani birga imzolang."]
  }
};

// public/curriculum.js
var uz = (s) => s.replace(/([oOgG])'/g, "$1‘").replace(/'/g, "’");
var deep = (v) => typeof v === "string" ? uz(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
var L = (title, tool, idea, points, steps, task, up, checks, prompt, quiz) => ({ title, tool, idea, points, steps, task, up, checks, prompt, quiz });
var raw = [
  { name: "Start", color: "lilac", month: 1, weeks: "1-hafta", goal: "Ish joyini tartibga solish va Claude bilan bemalol gaplashish.", project: "3 oylik shaxsiy reja", lessons: [
    L(
      "Ish joyingizni tayyorlaymiz",
      "Kompyuter, Google",
      "AI bilan ishlaganda bir kunda o'nlab rasm va video yig'iladi. Papkasi tartibli odam ishini topadi, tartibsizi esa qaytadan qiladi. Bugun kompyuterda, Google Drive'da va akkauntlarda tartib o'rnatamiz.",
      ["Papka, fayl nomi va Drive", "Kuchli parol va ikki bosqichli himoya", "Faylni havola qilib ulashish"],
      ["Ish stolida AI-kurs papkasini oching. Ichida: 1-Promptlar, 2-Rasmlar, 3-Videolar, 4-Ovozlar, 5-Tayyor ishlar.", "Google akkauntingizga kamida 12 belgili parol qo'ying va ikki bosqichli tasdiqlashni yoqing.", "drive.google.com da xuddi shu papkalarni oching va bitta rasm yuklang.", "Rasmga o'ng tugmani bosib, Ulashish orqali havola oling. Uni telefonda ochib tekshiring.", "Ekran rasmini olishni mashq qiling: Windows'da Win + Shift + S, Mac'da Cmd + Shift + 4."],
      "5 ta papkangiz ko'ringan ekran rasmini yuklang. Izohga ikki bosqichli himoya yoqilganini yozing. Parol yoki kodni hech kimga yubormang, o'qituvchiga ham.",
      "Ekran rasmi",
      ["5 ta papka to'g'ri nomlangan", "Ikki bosqichli himoya yoqilgan", "Rasmda parol yoki kod ko'rinmaydi"],
      "",
      [
        ["Qaysi fayl nomi eng tushunarli?", ["video1(2)final", "2027-01-kofe-reklama-v2", "asdf"], 1, "Sana, mavzu va versiya yozilsa, keyin oson topiladi."],
        ["SMS orqali kelgan kodni kimga aytish mumkin?", ["Bank xodimiga", "O'qituvchiga", "Hech kimga"], 2, "Kodni so'ragan odam deyarli har doim firibgar."]
      ]
    ),
    L(
      "AI nima va Claude bilan birinchi suhbat",
      "Claude",
      "Claude'ni yangi ishga kelgan aqlli xodim deb tasavvur qiling: juda ko'p narsa biladi, lekin sizni ham, ishingizni ham tanimaydi. Yaxshi tushuntirsangiz, yaxshi ishlaydi. Ba'zan u ishonch bilan xato gapiradi, shuning uchun raqam, sana va ismni doim tekshirasiz.",
      ["AI nimani yaxshi qiladi, qayerda adashadi", "Savol berish, davom ettirish, yangi suhbat", "Muhim ma'lumotni tekshirish"],
      ["claude.ai ga Google akkauntingiz bilan kiring.", "O'zingizni tanishtiring va AI video bo'yicha 3 ta maslahat so'rang.", "Javobni ikki marta o'zgartiring: «soddaroq tushuntir», keyin «faqat bitta eng muhimini qoldir».", "Shahringiz haqida 5 ta fakt so'rang va Google orqali tekshiring.", "Xato topsangiz, Claude'ga ayting va javobini kuzating."],
      "Suhbatingizning eng foydali joyi ko'ringan ekran rasmini yuklang. Izohga yozing: 5 ta faktdan nechtasi to'g'ri chiqdi va qayerdan tekshirdingiz.",
      "Ekran rasmi",
      ["Kamida 5 ta xabar yozilgan", "Javob ikki marta aniqlashtirilgan", "5 ta fakt tekshirilgan"],
      "Salom! Mening ismim [ism]. Men [kasbingiz]. Kompyuterni oddiy darajada bilaman. AI yordamida video qilishni noldan o'rganib, shu orqali karyera qurmoqchiman. Eng sodda tilda 3 ta maslahat ber: birinchi oyda nimaga e'tibor qilay?",
      [
        ["AI javobi har doim to'g'rimi?", ["Yo'q, raqam va sanani tekshiraman", "Ha, u hamma narsani biladi", "Faqat inglizchasi to'g'ri"], 0, "AI ishonchli ohangda ham xato qilishi mumkin."],
        ["AI ga nimani yozmaysiz?", ["Video g'oyasini", "Parol va karta raqamini", "Ssenariyni"], 1, "Maxfiy ma'lumot hech qayerga yozilmaydi."]
      ]
    ),
    L(
      "Boss: 3 oylik shaxsiy reja",
      "Claude",
      "Karyera «zo'r mutaxassis bo'laman» degan gapdan emas, sana va raqamdan boshlanadi. Bugun Claude sizdan savol so'raydi, siz javob berasiz va birgalikda reja tuzasiz.",
      ["Claude'ga o'zidan savol so'ratish", "Maqsadni o'lchanadigan qilish", "Haqiqiy vaqtga moslash"],
      ["Quyidagi promptni yuboring va savollarga rostini yozing.", "Haftasiga necha soat ajrata olishingizni hisoblang.", "Reja og'ir bo'lsa, Claude'ga aytib yengillashtiring.", "Rejani hujjat qilib saqlang va 1-Promptlar papkasiga soling."],
      "Rejangizni yuklang: kim bo'lmoqchisiz, haftasiga necha soat ishlaysiz, 3 oydan keyin qo'lingizda qanday 3 ta tayyor ish bo'ladi.",
      "PDF, hujjat yoki ekran rasmi",
      ["Maqsad raqam va sana bilan yozilgan", "Haftalik soat haqiqiy", "3 ta tayyor ish aniq aytilgan"],
      "Men AI video mutaxassisi bo'lib karyera qurmoqchiman. Menga 3 oylik reja tuzishda yordam ber. Avval mendan 7 ta savolni bittadan so'ra: vaqtim, tajribam, kim uchun video qilmoqchiman, byudjetim, nimadan qo'rqaman. Hamma javobimdan keyin bir sahifalik reja yoz. Bajarib bo'lmaydigan va'da berma: vaqtim yetmasa, ochiq ayt.",
      [["Qaysi maqsad yaxshiroq?", ["Zo'r mutaxassis bo'laman", "Ko'p video qilaman", "31-martgacha 3 ta tayyor rolik va 1 ta mijoz"], 2, "Sanasi va o'lchovi bor maqsadni tekshirib bo'ladi."]]
    )
  ] },
  { name: "Prompt asoslari", color: "sun", month: 1, weeks: "2-hafta", goal: "Nima xohlayotganingizni AI ga aniq aytish.", project: "Prompt dueli: oldin va keyin", lessons: [
    L(
      "5 qismli prompt",
      "Claude",
      "Oshpazga «ovqat qil» desangiz, xohlaganini pishiradi. «4 kishiga, achchiq bo'lmagan, 30 daqiqada tayyor bo'ladigan osh» desangiz, aynan kerakligi chiqadi. Prompt ham buyurtma: rol, vaziyat, vazifa, shart va ko'rinish.",
      ["Rol, vaziyat, vazifa, shart, ko'rinish", "Sababini aytish nega foydali", "Noaniq so'zni raqamga almashtirish"],
      ["Claude'ga faqat «kafe uchun video g'oya ber» deb yozing. Javobni saqlang.", "Promptlar bo'limidagi konstruktorni oching va 5 qismni to'ldiring.", "Yangi suhbatda to'liq promptni yuboring va ikki javobni solishtiring.", "«Qisqa», «zo'r», «chiroyli» so'zlarini toping va raqam yoki aniq belgiga almashtiring.", "Bitta shartning sababini yozing va javob qanday o'zgarganini ko'ring."],
      "Bir vazifaning oddiy va 5 qismli prompti hamda ikkala javobini yuklang. Izohga eng katta farqni 2 gapda yozing.",
      "Ekran rasmi yoki hujjat",
      ["5 qismning hammasi bor", "Noaniq so'z qolmagan", "Farq aniq aytilgan"],
      "Rol: sen qisqa videolar rejissyorisan.\nVaziyat: Samarqanddagi kichik oilaviy kafe, mijozlari asosan talabalar.\nVazifa: Instagram Reels uchun 5 ta g'oya ber.\nShart: har biri 20 soniyadan oshmasin va AI bilan yaratsa bo'ladigan bo'lsin, chunki syomka uchun byudjet yo'q.\nKo'rinish: jadval. Ustunlar: g'oya, birinchi 2 soniyada nima ko'rinadi, nega talabani to'xtatadi.",
      [
        ["Qaysi shart aniqroq?", ["Juda qisqa bo'lsin", "20 soniyadan oshmasin", "Uzun bo'lmasin"], 1, "Raqamni tekshirib bo'ladi, «qisqa»ni esa har kim har xil tushunadi."],
        ["Shartning sababini nega yozasiz?", ["Claude maqsadni tushunib, o'zi ham to'g'ri qaror qiladi", "Prompt uzun ko'rinishi uchun", "Majburiy qoida"], 0, "Sabab berilsa, siz aytmagan holatlarda ham to'g'ri tanlaydi."]
      ]
    ),
    L(
      "Namuna, bo'laklash va format",
      "Claude",
      "Ming marta tushuntirgandan bir marta ko'rsatgan yaxshi. Claude'ga 3 ta namuna bersangiz, uslubni o'zi ushlab oladi. Namuna, matn va topshiriq aralashib ketmasligi uchun ularni alohida yorliq bilan ajratasiz.",
      ["3-5 ta namuna bilan uslub o'rgatish", "Bo'laklarni yorliq bilan ajratish", "«Qilma» o'rniga «shunday qil»"],
      ["O'zingizga yoqqan 3 ta video matnini toping.", "Ularni <namuna> yorliqlari ichiga qo'ying.", "Avval uslubni tasvirlatib oling, keyin o'z mavzuingizga yozdiring.", "Promptdagi har bir «yozma, qilma» ni nima qilish kerakligiga aylantiring.", "Javob shaklini o'zgartiring: jadval, ro'yxat, 3 ta gap."],
      "Namunali promptingiz va chiqqan matnni yuklang. Izohga yozing: Claude uslubning qaysi 3 belgisini ushladi?",
      "Ekran rasmi yoki hujjat",
      ["Kamida 3 ta namuna bor", "Bo'laklar ajratilgan", "Yangi matn ko'chirma emas"],
      "<namunalar>\n<namuna>[1-matn]</namuna>\n<namuna>[2-matn]</namuna>\n<namuna>[3-matn]</namuna>\n</namunalar>\n\n<vazifa>\nAvval namunalar uslubini 5 ta belgi bilan tasvirla: gap uzunligi, ohang, boshlanishi, so'z tanlashi, yakuni.\nKeyin shu uslubda [mavzu] haqida yangi matn yoz. Gaplarni o'zing tuz.\n</vazifa>\n\n<shakl>\n1-qism: 5 ta belgi, ro'yxat. 2-qism: tayyor matn, 60 so'zgacha.\n</shakl>",
      [
        ["Yorliqlar (<namuna>) nima uchun kerak?", ["Dastur kodi yozish uchun", "Chiroyli ko'rinish uchun", "Namuna bilan topshiriqni ajratish uchun"], 2, "Claude qaysi matn namuna, qaysi biri buyruq ekanini adashtirmaydi."],
        ["Qaysi ko'rsatma yaxshiroq?", ["Zerikarli yozma", "Har gap 10 so'zgacha, birinchi gap savol bo'lsin", "Yomon yozma"], 1, "Nima qilish kerakligi aytilsa, natija aniq chiqadi."]
      ]
    ),
    L(
      "Boss: prompt dueli",
      "Claude",
      "Bir vazifa, ikki prompt, bitta g'olib. Duelda did emas, mezon hal qiladi: avval nimani yaxshi deb hisoblashingizni yozasiz, keyin baholaysiz.",
      ["Bir vazifani ikki xil so'rash", "Mezon bilan baholash", "Bitta o'zgartirish qoidasi"],
      ["3 ta vazifa tanlang: g'oya, matn va jadval.", "Har biriga kuchsiz va kuchli prompt yozing.", "4 ta mezon belgilang va ikkala javobga 1 dan 5 gacha ball qo'ying.", "Kuchli promptda faqat bitta narsani o'zgartirib, ball qanday o'zgarishini ko'ring."],
      "3 ta duel jadvalini yuklang: kuchsiz prompt, kuchli prompt, ballar va g'alaba sababi.",
      "Hujjat, jadval yoki ekran rasmi",
      ["3 ta duel bor", "4 ta mezon bilan baholangan", "Bitta o'zgarishning ta'siri yozilgan"],
      "Ikki javobni xolis baholaysan. Mezonlar: aniqlik, foyda, tabiiy til, topshiriqqa moslik. Har biriga 1 dan 5 gacha ball va bir gapda sabab yoz. Qaysi biri meniki ekanini bilmaysan va so'ramaysan.\n<javob_1>[birinchi javob]</javob_1>\n<javob_2>[ikkinchi javob]</javob_2>\nJadval ber, oxirida kuchsiz javob promptiga nima yetishmaganini ayt.",
      [["Nega bir vaqtda faqat bitta narsa o'zgartiriladi?", ["Qaysi o'zgarish ta'sir qilganini bilish uchun", "Vaqt tejash uchun", "Claude ko'pini tushunmaydi"], 0, "Uchtasini birga o'zgartirsangiz, sababini bilmaysiz."]]
    )
  ] },
  { name: "Prompt ustasi", color: "coral", month: 1, weeks: "3-hafta", goal: "Katta ishni bo'laklab qildirish va natijani tekshirish.", project: "10 promptli shaxsiy kutubxona", lessons: [
    L(
      "Katta ishni zanjirga bo'lish",
      "Claude",
      "«Menga film qilib ber» degan prompt ishlamaydi, xuddi «uy qurib ber» degandek. Usta ishni bo'ladi: g'oya, reja, qoralama, tuzatish. Har qadam natijasini ko'rib, keyingisiga o'tasiz.",
      ["Ishni 4-5 qadamga bo'lish", "Avval savol, keyin javob usuli", "Har qadamda to'xtab tekshirish"],
      ["Bitta katta vazifa oling: 30 soniyalik reklama ssenariysi.", "Avval uni bitta prompt bilan so'rang va natijani saqlang.", "Endi zanjir bilan: tomoshabin, 10 ta g'oya, tanlash, reja, matn, tuzatish.", "Har qadamdan keyin «davom et» deyishdan oldin nimanidir o'zgartiring.", "Ikki natijani solishtiring."],
      "Zanjiringizning hamma qadamini va yakuniy natijani yuklang. Izohga qaysi qadamda o'zingiz aralashganingizni yozing.",
      "Hujjat yoki ekran rasmlari",
      ["Kamida 4 ta qadam bor", "Kamida 2 joyda siz qaror qilgansiz", "Bitta promptli natija bilan solishtirilgan"],
      "Biz [vazifa] ni bosqichma-bosqich qilamiz. Bosqichlar: 1) tomoshabin haqida menga 3 ta savol, 2) 10 ta g'oya, 3) men tanlagan g'oyaga reja, 4) qoralama, 5) tuzatish.\nHar bosqichdan keyin to'xta va mening javobimni kut. Mendan ma'lumot yetishmasa, taxmin qilma, so'ra. Hozir faqat 1-bosqichni bajar.",
      [
        ["Zanjirning asosiy foydasi nima?", ["Ko'proq matn chiqadi", "Xatoni erta qadamda tuzatasiz", "Claude tezlashadi"], 1, "Noto'g'ri g'oyaga yozilgan zo'r ssenariydan foyda yo'q."],
        ["Claude'da ma'lumot yetishmasa nima qilgani yaxshi?", ["O'zi o'ylab topgani", "Jim qolgani", "Sizdan so'ragani"], 2, "Buni promptda aytib qo'yish kerak."]
      ]
    ),
    L(
      "Tekshirish va o'zini tuzattirish",
      "Claude",
      "Claude'dan «yaxshimi?» deb so'rasangiz, ko'pincha «ha» deydi. Mezon bersangiz, kamchilikni topadi. Muharrir ham shunday ishlaydi: ro'yxat bo'yicha.",
      ["Mezon bilan tekshirtirish", "Ishonch darajasini so'rash", "Xatoni qoidaga aylantirish"],
      ["Oldingi ssenariyingizni oling.", "5 ta mezon yozing: ilgak, til, uzunlik, foyda, rostlik.", "Claude'ga yangi suhbatda qattiqqo'l muharrir sifatida baholating.", "Eng past ballni tuzattiring va qayta baholating.", "Takrorlangan xatoni bitta qoida qilib yozib qo'ying."],
      "Birinchi baho, tuzatilgan variant va ikkinchi bahoni yuklang. Izohga chiqqan yangi qoidangizni yozing.",
      "Hujjat yoki ekran rasmi",
      ["5 ta mezon bor", "Ikki marta baholangan", "Yangi qoida yozilgan"],
      "Sen qattiqqo'l muharrirsan. Matnni 5 ta mezon bo'yicha 1 dan 5 gacha bahola: ilgak, tabiiy o'zbek tili, uzunlik (30 soniya), foyda, rostlik.\nHar past ball uchun aynan qaysi gap ayblikligini ko'rsat va yangi variantini yoz. Ishonching komil bo'lmagan faktlarni alohida ro'yxat qil: ularni o'zim tekshiraman. Hammasi yaxshi bo'lsa, shunday deb ayt, kamchilik o'ylab topma.\n<matn>[matn]</matn>",
      [
        ["Nega yangi suhbatda tekshirtiriladi?", ["Tezroq ishlaydi", "Oldingi gaplar ta'sir qilmaydi", "Bepul bo'ladi"], 1, "Yangi ko'z bilan qaragandek bo'ladi."],
        ["Qaysi so'rov foydaliroq?", ["Yaxshimi?", "Senga yoqdimi?", "5 mezon bo'yicha bahola va ayb gapni ko'rsat"], 2, "Aniq mezon aniq fikr beradi."]
      ]
    ),
    L(
      "Boss: shaxsiy prompt kutubxonasi",
      "Claude, Google Docs",
      "Oshpazning retsept daftari bor, sizniki esa prompt kutubxonasi. Bo'sh joylari [qavs] ichida turgan qolip yuz marta ishlaydi.",
      ["Promptni qolipga aylantirish", "Nom, maqsad va namuna natija", "Kutubxonani yangilab borish"],
      ["Shu paytgacha eng yaxshi ishlagan promptlaringizni yig'ing.", "O'zgaradigan joylarni [qavs] ichiga oling.", "Har biriga nom, qachon ishlatilishi va bitta namuna natija yozing.", "Uchtasini boshqa mavzuda sinab, ishlashini tekshiring.", "Hujjatni Drive'dagi 1-Promptlar papkasiga soling."],
      "10 ta qolipli kutubxonangizni yuklang. Izohga sinagan 3 tasining natijasini yozing.",
      "PDF, hujjat yoki havola",
      ["10 ta prompt bor", "O'zgaruvchi joylar belgilangan", "3 tasi yangi mavzuda sinalgan"],
      "Mana yaxshi ishlagan promptim: <prompt>[prompt]</prompt>\nUni qayta ishlatiladigan qolipga aylantir: o'zgaradigan joylarni [qavs] ichiga ol, har qavsga bir gapli izoh va misol ber, keraksiz gaplarni olib tashla. Oxirida qolip qaysi holatda ishlamasligini ayt.",
      [["Qolipdagi [qavs] nima?", ["Har safar almashtiriladigan joy", "Xato belgisi", "Bezak"], 0, "Mavzu, tomoshabin, uzunlik shu yerda almashadi."]]
    )
  ] },
  { name: "Claude studiyasi", color: "mint", month: 1, weeks: "4-hafta", goal: "Loyiha, konnektor, artefakt va skill bilan o'z ish tizimini qurish.", project: "O'zingiz yaratgan birinchi skill", lessons: [
    L(
      "Loyiha, bilim fayllari va konnektor",
      "Claude Projects",
      "Oddiy suhbatda har safar o'zingizni qayta tanishtirasiz. Loyiha (Project) esa alohida ish xonasi: qoida va hujjatlar bir marta qo'yiladi. Konnektor shu xonaga Drive eshigini ochadi.",
      ["Loyiha va ko'rsatma yozish", "Bilim fayllarini yuklash", "Drive'ni ulash va ruxsatni boshqarish"],
      ["Claude'da «AI studiyam» degan loyiha oching.", "Ko'rsatmaga yozing: tomoshabin, ohang, taqiqlar, javob shakli.", "Prompt kutubxonangiz va 3 ta eng yaxshi matningizni yuklang.", "Sozlamalardan Google Drive konnektorini ulang va AI-kurs papkangizdan bitta faylni toptiring.", "Bir xil savolni loyiha ichida va tashqarisida berib, farqini ko'ring."],
      "Loyiha ko'rsatmasi va ikki javob solishtirilgan ekran rasmini yuklang.",
      "Ekran rasmi",
      ["Ko'rsatma to'liq", "Bilim fayllari yuklangan", "Farq ko'rinadi"],
      "Loyiham uchun ko'rsatma yozishda yordam ber. Menga 7 ta savolni bittadan ber: tomoshabin, ohang, mavzular, taqiqlar, javob shakli haqida. Keyin 150 so'zdan oshmaydigan ko'rsatma yoz va uni sinash uchun 3 ta topshiriq taklif qil.",
      [
        ["Loyiha qachon kerak?", ["Bir martalik savolda", "Bir mavzuga ko'p qaytganda", "Hech qachon"], 1, "Har safar qayta tushuntirib o'tirmaysiz."],
        ["Konnektorga qanday ruxsat berasiz?", ["Hammasini", "Birovning akkauntini", "Faqat ishga keraklisini"], 2, "Kam ruxsat, kam xavf."]
      ]
    ),
    L(
      "Artefakt va tayyor skilllar",
      "Claude",
      "Artefakt bu Claude yasagan tayyor buyum: jadval, sahifa, kichik dastur. Skill esa Claude'ga yozib berilgan retsept: ishni qaysi tartibda va qaysi qoida bilan qilish. Bugundan sizga tayyor skilllar beriladi.",
      ["Artefakt yasash va tuzattirish", "Prompt, loyiha va skill farqi", "Kurs skilllarini o'rnatish"],
      ["Claude sozlamalarida kod bajarish va fayl yaratishni yoqing.", "Kredit va xarajat hisoblagichini artefakt qilib yarating. Uchta raqam bilan tekshiring.", "Asboblar bo'limidan «Prompt ustasi» skillini oling.", "Skillni Claude'ga yuklang va yoqing.", "Oddiy bir promptingizni shu skill bilan yaxshilang."],
      "Hisoblagich artefakti va skill yoqilgan ekran rasmini yuklang. Izohga skill promptingizda nimani o'zgartirganini yozing.",
      "Ekran rasmi yoki havola",
      ["Hisoblagich to'g'ri hisoblaydi", "Skill o'rnatilgan", "Skill natijasi solishtirilgan"],
      "Menga artefakt ko'rinishida video xarajati hisoblagichini yasab ber. Kiritiladi: kadrlar soni, har kadrga urinishlar, bitta urinish krediti, 100 kredit narxi, montaj soati, soatbay narxim. Chiqadi: jami kredit, tannarx va mijozga taklif narxi (foyda foizini o'zim yozaman). O'zbek tilida, telefonda qulay. Hisobni tekshirishim uchun bitta misolni qadam bilan ko'rsat.",
      [
        ["Skill nimaga o'xshaydi?", ["Yozib qo'yilgan retseptga", "Rasmga", "Parolga"], 0, "Usul bir marta yoziladi, har safar ishlaydi."],
        ["Begona odam bergan skillni nima qilasiz?", ["Darhol o'rnataman", "Avval ichini o'qiyman", "Do'stlarga tarqataman"], 1, "Ichida zararli ko'rsatma bo'lishi mumkin."]
      ]
    ),
    L(
      "Boss: o'z skillingiz",
      "Claude",
      "Endi retseptni o'zingiz yozasiz. Yaxshi skill uch narsani biladi: qachon ishga tushadi, qadamlari qanday va yaxshi natija qanday ko'rinadi.",
      ["Skill tarkibi: nom, tavsif, qadam, namuna", "3 xil mavzuda sinash", "Xatoni yangi qoidaga aylantirish"],
      ["Eng ko'p takrorlaydigan ishingizni tanlang.", "Claude'dan skill yaratishda yordam so'rang va savollariga javob bering.", "Eng yaxshi ishingizni namuna qilib bering.", "Skillni o'rnating va 3 xil mavzuda sinang.", "Eng zaif natijadan bitta yangi qoida chiqarib, skillga qo'shing."],
      "Skillingiz faylini yoki matnini va 3 ta sinov natijasini yuklang.",
      "Hujjat, ekran rasmi yoki havola",
      ["Qachon ishlashi yozilgan", "3 ta mavzuda sinalgan", "Yangi qoida qo'shilgan"],
      "Men «[ish nomi]» degan skill yaratmoqchiman. Avval bittadan savol berib qoidalarimni bil: qachon ishlatiladi, qanday qadamlar, yaxshi natija qanday, nimalar taqiqlangan. Keyin skillni yaratib ber, 3 ta sinov topshirig'i taklif qil va qanday o'rnatishni sodda tushuntir.",
      [["Skill tavsifida eng muhimi nima?", ["Uzunligi", "Qachon ishga tushishi", "Muallif ismi"], 1, "Claude skillni aynan tavsifiga qarab ochadi."]]
    )
  ] },
  { name: "Bozor va ssenariy", color: "sky", month: 2, weeks: "5-hafta", goal: "Raqobatchilarni o'rganib, odam to'xtaydigan ssenariy yozish.", project: "7 kunlik kontent reja va 3 ssenariy", lessons: [
    L(
      "Instagramda raqobatchi tahlili",
      "Instagram, Meta Ad Library, Claude",
      "G'oyani osmondan olmaymiz. Bozorda nima ishlayotganini ko'ramiz, sababini tushunamiz va o'zimiznikini qilamiz. Usul ko'chiriladi, video ko'chirilmaydi.",
      ["Qaysi sahifa va videoni tanlash", "Reklama kutubxonasidan foydalanish", "Raqamdan qonuniyat chiqarish"],
      ["Sohangizdagi 5 ta sahifani toping va har biridan eng ko'p ko'rilgan 3 ta Reels tanlang.", "Jadvalga yozing: havola, ko'rishlar, birinchi 3 soniya, mavzu, uzunligi, chaqiriq.", "facebook.com/ads/library da shu sohaning reklamalarini ko'ring va uzoq vaqtdan beri aylanayotganlarini belgilang.", "Jadval va ekran rasmlarini Claude'ga bering, «Raqobat tahlili» skilli bilan tahlil qildiring.", "3 ta xulosa yozing: nimani olaman, nimani qilmayman, nimada farq qilaman."],
      "15 ta videoli jadval va 3 ta xulosani yuklang. Raqamlarni o'zingiz ko'chiring, sahifalarni avtomatik yig'adigan begona dasturlardan foydalanmang.",
      "Jadval, PDF yoki havola",
      ["15 ta video bor", "Birinchi 3 soniya tasvirlangan", "3 ta xulosa amaliy"],
      "Mana 15 ta raqobatchi videosi jadvali: <jadval>[jadval]</jadval>\nFaqat shu jadvaldagi ma'lumotga tayan. 1) Eng ko'p ko'rilgan 5 tasida qaysi ilgak va mavzu takrorlanadi? 2) Buni nechta misol tasdiqlaydi, nechtasi rad etadi? 3) Hech kim qilmayotgan nima bor? 4) Menga 5 ta o'ziga xos g'oya ber. 15 ta misol xulosa uchun kam bo'lsa, shuni ham ayt.",
      [
        ["Raqobatchidan nimani olasiz?", ["Videosini", "Usulini", "Matnini"], 1, "Usul hammaniki, video esa muallifniki."],
        ["Uzoq aylanayotgan reklama nimani bildirishi mumkin?", ["U foyda keltirayotganini", "Unutilganini aniq", "Arzonligini"], 0, "Ko'pincha ishlamagan reklama tez o'chiriladi, lekin bu aniq dalil emas."]
      ]
    ),
    L(
      "Ilgak, hikoya va ssenariy",
      "Claude",
      "Yaxshi video bir savol ochadi va oxirida yopadi. Birinchi 2-3 soniya ilgak: odam to'xtamasa, qolganini hech kim ko'rmaydi. Keyin istak, to'siq va o'zgarish keladi.",
      ["Ilgakning 5 turi", "Istak, to'siq, o'zgarish", "Ovoz chiqarib tekshirish"],
      ["Tahlildagi eng yaxshi g'oyangizni oling.", "«Ssenariy ustasi» skilli bilan 30 soniyalik ssenariy yozdiring.", "5 xil ilgak oling: savol, kutilmagan holat, raqam, xato, va'da.", "Ovoz chiqarib o'qing, vaqtini o'lchang va gapirmaydigan so'zlaringizni almashtiring.", "Har kadrni AI yarata oladimi, tekshiring."],
      "Jadval ko'rinishidagi ssenariyni yuklang: soniya, kadr, matn, ovoz. O'zingiz o'qigan ovoz yozuvini qo'shsangiz, yana yaxshi.",
      "Hujjat, ekran rasmi yoki ovoz",
      ["Ilgak birinchi 3 soniyada", "30 soniyaga sig'adi", "Yakun ilgakdagi savolni yopadi"],
      "G'oya: [g'oya]. Tomoshabin: [kim].\n30 soniyalik ssenariy yoz. Jadval: soniya, kadrda nima ko'rinadi, nima deyiladi, qanday ovoz.\nIstak, to'siq va o'zgarish aniq bo'lsin. Har kadrda bitta harakat bo'lsin, chunki uni AI video yaratadi. Og'zaki o'zbek tilida yoz. Oxirida 5 xil ilgak ber: savol, kutilmagan holat, raqam, xato, va'da.",
      [
        ["Ilgakdan keyin nima keladi?", ["Titr", "Logotip", "Istak va to'siq"], 2, "Tomoshabin qahramonga nima bo'lishini bilgisi keladi."],
        ["Nega har kadrda bitta harakat?", ["AI video shunda kamroq buziladi", "Arzon ko'rinadi", "Qoida shunday"], 0, "Ikki-uch harakat birga kelsa, kadr chalkashadi."]
      ]
    ),
    L(
      "Boss: 7 kunlik kontent reja",
      "Claude",
      "Tahlil, g'oya va ssenariy bitta rejaga yig'iladi. Shu rejadagi ssenariylar keyingi bosqichlarda haqiqiy videoga aylanadi.",
      ["Tanishtiruvchi, foydali va sotuvchi video", "Rejani kuchga moslash", "Eng yaxshi 3 tasini ishlab chiqish"],
      ["Loyihangizda 7 kunlik reja tuzdiring.", "Har kunga maqsad belgilang: tanitish, foyda yoki sotuv.", "Eng kuchli 3 tasiga to'liq ssenariy yozing.", "Uchalasini «Video tekshiruvchi» skillidan o'tkazib, tuzating."],
      "7 kunlik reja va 3 ta tekshirilgan ssenariyni yuklang.",
      "PDF, jadval yoki havola",
      ["7 ta g'oyada ilgak bor", "3 ta to'liq ssenariy", "Tekshiruvdan keyin tuzatilgan"],
      "Loyihadagi tahlil va g'oyalarga tayanib 7 kunlik reja tuz. Ustunlar: kun, maqsad (tanitish, foyda, sotuv), mavzu, ilgak, nechta AI kadr kerak, taxminiy mehnat soati. Jami haftasiga [n] soatdan oshmasin. Oshib ketsa, qaysi videoni olib tashlashni ayt.",
      [["Hamma video sotuvchi bo'lsa nima bo'ladi?", ["Odam charchab ketadi", "Sotuv yetti barobar oshadi", "Farqi yo'q"], 0, "Avval foyda va ishonch, keyin taklif."]]
    )
  ] },
  { name: "AI rasm", color: "lilac", month: 2, weeks: "6-hafta", goal: "So'z bilan kadr yaratish, uslub va qahramonni bir xil saqlash.", project: "8 kadrli AI raskadrovka", lessons: [
    L(
      "Rasm prompti",
      "Nano Banana",
      "Rasm AI ga operatorga gapirgandek gapiring. «Chiroyli rasm» hech narsa aytmaydi, «kechki quyosh yondan tushyapti, yuz yarmi soyada» hammasini aytadi. Formula: kim, nima qilyapti, qayerda, kadr, yorug'lik va uslub.",
      ["Rasm promptining 6 qismi", "Planlar: umumiy, o'rta, yirik", "Tahrirda «qolgani o'zgarmasin» qoidasi"],
      ["Gemini'da yoki Google Flow'da Nano Banana'ni oching. Hozircha bepul limit yetadi.", "«Kadr prompti» skilli bilan bitta sahnaga prompt oling.", "Bir xil sahnani 3 xil planda yarating: umumiy, o'rta, yirik.", "Faqat yorug'likni o'zgartiring va farqini ko'ring.", "Bitta rasmni tahrirlang: bir narsani almashtiring, qolgani o'zgarmasin deb yozing."],
      "4 ta rasmni bitta sahifaga yig'ib yuklang: 3 xil plan va 1 ta tahrir. Izohga promptlarini yozing.",
      "Rasm",
      ["Promptda 6 qism bor", "3 xil plan aniq farq qiladi", "Tahrirda faqat bitta narsa o'zgargan"],
      "Menga rasm uchun ingliz tilida prompt yoz. Sahna: [sahna].\nTartib: subject, action, location, shot type, lighting, style. Bitta abzats, 60 so'zgacha. Xohlagan narsamni tasvirla, «yo'q bo'lsin» demagin: masalan «no cars» emas, «empty street».\nKeyin o'zbekcha tarjimasini va yorug'likning 3 ta boshqa variantini ber.",
      [
        ["Bo'sh ko'cha kerak bo'lsa nima deb yozasiz?", ["no cars, no people", "empty quiet street at dawn", "ko'chada hech narsa bo'lmasin"], 1, "Xohlaganingizni tasvirlang, xohlamaganingizni emas."],
        ["Hissiyotni ko'rsatish uchun qaysi plan mos?", ["Umumiy", "Uzoq", "Yirik"], 2, "Yirik planda yuz va ko'z gapiradi."]
      ]
    ),
    L(
      "Uslub pasporti va doimiy qahramon",
      "Nano Banana, Claude",
      "Filmdagi 10 ta kadr bitta filmdan ekani bilinishi kerak. Buning ikki siri bor: uslub pasporti (rang, yorug'lik, linza) va qahramon varag'i (yuz, kiyim, belgi). Ikkalasi har promptda takrorlanadi.",
      ["Uslub pasporti yozish", "Qahramon varag'ini yaratish", "Namuna rasm bilan ishlash"],
      ["O'zingizga yoqqan 5 ta kadrni Claude'ga berib, umumiy uslubini 50 so'zda yozdiring.", "O'ylab topilgan qahramonga 3 ta belgi bering: masalan sariq sharf, kalta soch, dumaloq ko'zoynak.", "Uning old, yon va yarim yon ko'rinishini bitta varaqda yarating.", "Shu varaqni namuna qilib, 4 xil joyda ko'rsating.", "Yuzi yoki kiyimi o'zgarganini qayta qiling."],
      "Qahramon varag'i va 4 ta sahnani yuklang. Izohga uslub pasportini yozing.",
      "Rasm",
      ["4 sahnada bir qahramon", "3 ta belgi saqlangan", "Haqiqiy odamning ruxsatsiz nusxasi emas"],
      "Mana 5 ta kadr. Umumiy uslubini ingliz tilida 50 so'zgacha «style passport» qilib yoz: ranglar, yorug'lik, linza, material, kayfiyat. Rassom yoki film nomini yozma.\nKeyin shu uslubda qahramon varag'i uchun prompt yoz: [qahramon tavsifi va 3 ta belgi], front, side and three-quarter view, plain background, same outfit.",
      [
        ["Qahramon o'zgarib ketmasligi uchun nima qilinadi?", ["Varag'i har safar namuna qilib beriladi", "Omadga ishoniladi", "Prompt qisqartiriladi"], 0, "Namuna rasm va bir xil tavsif birga ishlaydi."],
        ["Haqiqiy odam yuzidan qachon foydalanasiz?", ["Mashhur bo'lsa", "Yozma roziligi bo'lsa", "Internetda rasmi bo'lsa"], 1, "Rozilik bo'lmasa, o'ylab topilgan qahramon yarating."]
      ]
    ),
    L(
      "Boss: AI raskadrovka",
      "Nano Banana, Claude",
      "Raskadrovka videoning kadrma-kadr rejasi. Rasmda tuzatish deyarli bepul, videoda esa kredit ketadi. Shuning uchun avval shu yerda adashamiz.",
      ["Ssenariydan kadrga", "Planlarni almashtirish", "So'zsiz tushunarli hikoya"],
      ["5-bosqichdagi eng yaxshi ssenariyni 8 kadrga bo'ling.", "«Raskadrovka» skilli bilan 8 ta prompt oling: uslub va qahramon har birida takrorlansin.", "8 kadrni 9:16 da yarating.", "Tartib bilan qo'yib, bir odamga so'zsiz ko'rsating: hikoyani tushundimi?", "Tushunarsiz 2 kadrni qayta qiling."],
      "8 kadrli raskadrovkani bitta fayl qilib yuklang. Izohga ko'rsatgan odamingiz nimani tushunganini yozing.",
      "PDF yoki rasm",
      ["8 kadr bir filmdek", "Ketma-ket planlar har xil", "So'zsiz tushunarli"],
      "Ssenariy: [ssenariy]\nUslub pasporti: [pasport]\nQahramon: [tavsif]\n8 ta kadr uchun inglizcha rasm prompti yoz. Uslub va qahramon tavsifi har promptda so'zma-so'z takrorlansin. Ketma-ket ikkita bir xil plan bo'lmasin. Jadval: kadr, plan, prompt, o'zbekcha izoh, keyin videoda nima harakatlanadi.",
      [["Nega avval rasm, keyin video?", ["Rasmda tuzatish ancha arzon", "Video keyin chiqadi", "Farqi yo'q"], 0, "Xato kadrni videoga aylantirish kreditni yoqadi."]]
    )
  ] },
  { name: "AI video: Veo", color: "sun", month: 2, weeks: "7-hafta", goal: "Kadrni jonlantirish va kadrlarni bir-biriga ulash.", project: "20-30 soniyalik uzluksiz sahna", lessons: [
    L(
      "Veo prompti",
      "Google Flow (Veo)",
      "Video promptida vaqt bor: nima harakatlanadi va kamera nima qiladi. Formula: kamera, qahramon, harakat, joy, uslub va ovoz. Bitta kadr, bitta harakat.",
      ["Video promptning 6 qismi", "Ovoz va gapni promptda yozish", "Arzon rejimda sinash"],
      ["Google Flow'ni oching. Avval kunlik bepul kreditda sinang, yetmasa Google AI Pro oling va Asboblar bo'limida belgilang.", "«Veo prompti» skilli bilan bitta kadrga prompt oling.", "Avval eng arzon rejimda 2 ta sinov qiling.", "Raskadrovkangizdagi kadrni birinchi kadr qilib berib, xuddi shu harakatni yarating va matndan chiqqani bilan solishtiring.", "Kredit jurnalini oching: prompt, rejim, kredit, natija."],
      "Eng yaxshi kadringizni video qilib yuklang. Izohga promptini va jami sarflangan kreditni yozing.",
      "MP4 video",
      ["Kadrda bitta aniq harakat", "Buzilgan yuz yoki qo'l yo'q", "Kredit yozilgan"],
      "Veo uchun ingliz tilida bitta 8 soniyalik video prompti yoz.\nSahna: [sahna]. Tartib: camera movement and shot, subject, one action, location, style and light. Oxirida alohida qatorda: ambient sound, sound effect. Gap bo'lsa, qo'shtirnoqda va kim aytayotgani bilan.\nFaqat bitta harakat bo'lsin. Keyin qayeri buzilishi mumkinligini va soddaroq variantini ayt.",
      [
        ["Birinchi sinov qaysi rejimda qilinadi?", ["Eng qimmatida", "Eng arzonida", "Farqi yo'q"], 1, "Harakat to'g'ri chiqsa, keyin sifatlisida qayta qilasiz."],
        ["Kadr buzilsa birinchi nima qilasiz?", ["Promptni ikki barobar uzaytiraman", "Boshqa vosita olaman", "Harakatni soddalashtiraman"], 2, "Ko'p buzilish ortiqcha harakatdan keladi."]
      ]
    ),
    L(
      "Kadrdan kadrga: uzluksizlik",
      "Google Flow",
      "Sharf chap yelkada edi, endi o'ngda: tomoshabin darhol sezadi. Flow'da birinchi va oxirgi kadrni berish, namuna rasmlardan yaratish va klipni davom ettirish mumkin. Shular bilan sahna uzilmaydi.",
      ["Birinchi va oxirgi kadr usuli", "Namunalardan video yaratish", "Klipni davom ettirish"],
      ["Raskadrovkadan ikki qo'shni kadrni oling va Frames to Video bilan ulang.", "Qahramon varag'i va joy rasmini Ingredients to Video usulida berib, yangi kadr yarating.", "Bitta klipni Extend bilan davom ettiring.", "Ro'yxat bilan tekshiring: kiyim, qo'l, yorug'lik, yo'nalish.", "Qaysi usul qaysi holatga mosligini yozing."],
      "3 xil usulda qilingan 3 ta klipni bitta videoga ulab yuklang.",
      "MP4 video",
      ["3 ta usul ishlatilgan", "Qahramon bir xil", "Usullar xulosasi yozilgan"],
      "Mana ikkita kadrim: [1-kadr tavsifi] va [2-kadr tavsifi]. Birinchisidan ikkinchisiga 8 soniyada tabiiy o'tadigan inglizcha video prompti yoz: kamera bitta silliq harakat qilsin, kiyim, yorug'lik va yo'nalish o'zgarmasin. O'tish juda katta bo'lsa, orasiga qaysi kadr kerakligini ayt.",
      [
        ["Ikki kadr orasini to'ldirish uchun nima mos?", ["Extend", "Yangi suhbat", "Birinchi va oxirgi kadr usuli"], 2, "Boshini ham, oxirini ham o'zingiz belgilaysiz."],
        ["Uzluksizlik ro'yxatida nima bo'ladi?", ["Kiyim, qo'l, yorug'lik, yo'nalish", "Narx va muddat", "Musiqa nomi"], 0, "Shular o'zgarsa, sahna uziladi."]
      ]
    ),
    L(
      "Boss: uzluksiz sahna",
      "Google Flow",
      "Raskadrovkangiz endi harakatlanadi. Mukammal kadr emas, bir butun sahna kerak.",
      ["Kadrlarni rejalab yaratish", "Kredit byudjetiga sig'ish", "Yomon kadrdan voz kechish"],
      ["Raskadrovkadan 4-5 kadr tanlang va har biriga 3 tagacha urinish belgilang.", "Hammasini arzon rejimda yarating, faqat yaxshilarini sifatlida qayta qiling.", "Tayyorlarni ketma-ket ulang.", "Uzilgan joyni topib, bitta kadrni almashtiring.", "Rejadagi va haqiqiy kreditni solishtiring."],
      "20-30 soniyalik sahnani yuklang. Izohga yozing: reja bo'yicha necha kredit, aslida necha kredit ketdi.",
      "MP4 video",
      ["20-30 soniya", "Qahramon va uslub bir xil", "Kredit hisobi bor", "Boshi va oxiri bor"],
      "Mana kadrlarim: [kadrlar ro'yxati]. Bitta arzon urinish [n] kredit, sifatlisi [n] kredit, menda jami [n] kredit bor. Jadval tuz: kadr, usul, urinishlar, kredit, xavf darajasi. Kamida 20 foiz zaxira qolsin. Yetmasa, qaysi kadrni soddalashtirishni ayt.",
      [["3 urinishdan keyin ham chiqmasa?", ["Kredit tugaguncha urinaman", "Kadrni soddalashtiraman yoki almashtiraman", "Kursni tashlayman"], 1, "Limit qo'yilmasa, bitta kadr butun byudjetni yeydi."]]
    )
  ] },
  { name: "Ovoz va montaj", color: "coral", month: 2, weeks: "8-hafta", goal: "Tirik ovoz, ritm va subtitr bilan tayyor Reels yig'ish.", project: "30-45 soniyalik tayyor Reels", lessons: [
    L(
      "AI ovoz va musiqa",
      "ElevenLabs",
      "Odam yomon tasvirni kechiradi, yomon ovozni kechirmaydi. AI ovoz matnga qarab o'qiydi: qisqa gap, to'g'ri vergul va so'z bilan yozilgan raqam uni jonlantiradi. Ovozni nusxalash faqat egasining yozma roziligi bilan.",
      ["Matnni o'qishga tayyorlash", "Hissiyot va pauzani boshqarish", "Rozilik va tijorat huquqi"],
      ["«Ovoz matni» skilli bilan ssenariyni o'qishga tayyorlang.", "ElevenLabs'da bepul kreditda 3 xil ovozni sinang. O'zbekcha talaffuzni diqqat bilan tinglang.", "Tijorat uchun ishlatsangiz Starter tarifini oling: bepulida tijorat huquqi yo'q.", "[pause] kabi belgilar bilan bir gapni 3 xil kayfiyatda o'qiting.", "Videongizga mos 1 ta musiqa va 3 ta effekt yarating."],
      "30 soniyalik ovoz faylini yuklang. Izohga yozing: qaysi so'zlarni eshitilishiga qarab o'zgartirdingiz?",
      "MP3 yoki WAV",
      ["Talaffuz tushunarli", "Pauzalar tabiiy", "Faqat ruxsatli ovoz ishlatilgan"],
      "Matnni AI ovoz uchun tayyorla: gaplarni 12 so'zgacha qisqartir, raqam va qisqartmalarni so'z bilan yoz, nafas olinadigan joyga vergul yoki [pause] qo'y. Noto'g'ri o'qilishi mumkin bo'lgan so'zlarni alohida ro'yxat qilib, eshitilishiga yaqin yozilishini ber. Ma'nosini o'zgartirma.\n<matn>[matn]</matn>",
      [
        ["Kimning ovozini nusxalash mumkin?", ["Mashhur odamniki", "O'zimniki yoki yozma rozilik berganniki", "Istalgan odamniki"], 1, "Ruxsatsiz nusxa aldov va qonunbuzarlik bo'lishi mumkin."],
        ["Raqamni qanday yozasiz?", ["2027", "MMXXVII", "ikki ming yigirma yettinchi"], 2, "So'z bilan yozilsa, to'g'ri o'qiladi."]
      ]
    ),
    L(
      "CapCut: ritm va subtitr",
      "CapCut",
      "Montaj tosh yo'nishdek: ortiqchasini olib tashlasangiz, shakl chiqadi. Avval ovoz qo'yiladi, keyin kadrlar unga moslanadi. Subtitr shart, chunki ko'p odam ovozsiz ko'radi.",
      ["Avval ovoz, keyin tasvir", "Kesish, J va L kesish", "O'zbekcha subtitr"],
      ["CapCut'da 9:16 loyiha oching. Bepul versiya yetadi.", "Ovozni qo'ying va kadrlarni gaplarga moslang.", "Ikki joyda ovozni tasvirdan yarim soniya oldin boshlang.", "Musiqani gap ostida pasaytiring, 3 ta effekt qo'shing.", "Subtitr yozing: bir qatorda 3-5 so'z. Imlosini Claude'da tekshiring, o' va g' to'g'ri chiqsin."],
      "15 soniyalik parchani ikki xil yuklang: montajdan oldin va keyin, bitta videoda ketma-ket.",
      "MP4 video",
      ["Gap aniq eshitiladi", "Subtitrda imlo xatosi yo'q", "Kesishlar ritmga tushgan"],
      "Subtitr matnidagi imlo xatolarini to'g'rila, ma'nosini o'zgartirma. Keyin 3-5 so'zli qatorlarga bo'l, har qatorda bitta fikr bo'lsin. Tushunmagan joyingni [?] bilan belgila.\n<matn>[matn]</matn>",
      [
        ["Montaj nimadan boshlanadi?", ["Effektdan", "Ovozdan", "Filtrdan"], 1, "Ovoz videoning suyagi, kadrlar unga kiydiriladi."],
        ["Subtitr qatorida nechta so'z?", ["3-5", "10-15", "Farqi yo'q"], 0, "Bir qarashda o'qilishi kerak."]
      ]
    ),
    L(
      "Boss: tayyor Reels",
      "Hammasi",
      "Birinchi to'liq ishingiz: g'oya, ssenariy, kadr, video, ovoz va montaj bitta faylda. Buni odamlarga ko'rsatsa bo'ladi.",
      ["Boshidan oxirigacha yakunlash", "Tashqi fikr olish", "AI belgisini qo'yish"],
      ["7-bosqichdagi sahnaga ovoz, musiqa va subtitr qo'shing.", "«Video tekshiruvchi» skillidan o'tkazing.", "3 kishiga ko'rsating va qaysi soniyada zerikkanini yozib oling.", "Eng ko'p takrorlangan kamchilikni tuzating.", "1080p da saqlang va oxiriga AI yordamida yaratilganini yozing."],
      "30-45 soniyalik tayyor Reels'ni yuklang. Izohga 3 kishining fikri va qilgan tuzatishingizni yozing.",
      "MP4 video",
      ["30-45 soniya, 9:16", "Ovoz, musiqa va subtitr toza", "Fikr asosida tuzatilgan", "AI belgisi bor"],
      "Mana videomga 3 kishining fikri: [fikrlar]. Ularni saralaysan: qaysi biri takrorlangan muammo, qaysi biri did masalasi? Faqat eng ko'p ta'sir qiladigan bitta tuzatishni tanla va CapCut'da qanday qilishni qadamlab ayt.",
      [["Uch kishi uch xil fikr aytsa?", ["Hammasini qilaman", "Hech birini qilmayman", "Takrorlangan muammoni tuzataman"], 2, "Takrorlangan fikr did emas, muammo."]]
    )
  ] },
  { name: "Video turlari", color: "mint", month: 3, weeks: "9-hafta", goal: "Buyurtmachilar so'raydigan turli videolarni qila olish.", project: "3 xil turdagi video", lessons: [
    L(
      "Higgsfield: kamera va model tanlash",
      "Higgsfield",
      "Higgsfield bitta joyda bir nechta video modelini beradi, kamera harakatlari ham tayyor. Shuning uchun Kling yoki Seedance'ga alohida obuna shart emas. Usta vositani emas, vazifaga mos modelni tanlaydi.",
      ["Kamera harakatlari lug'ati", "Bir promptni 3 modelda sinash", "Bir oylik obunani rejalash"],
      ["Avval bajariladigan ishlar ro'yxatini tuzing, keyin Starter obunasini bir oyga oling va Asboblar bo'limida belgilang.", "Obuna olgan kuniyoq avtomatik uzaytirishni o'chiring.", "Bitta kadrga 3 xil kamera harakati bering: yaqinlashish, aylanish, ko'tarilish.", "Bir xil prompt va rasmni 2-3 modelda sinang.", "Jadval tuzing: model, sifat, harakat, tezlik, kredit."],
      "Bir kadrning 3 xil harakatli variantini bitta videoda yuklang. Izohga model jadvalini yozing.",
      "MP4 video",
      ["3 xil harakat aniq ko'rinadi", "Kamida 2 ta model solishtirilgan", "Kredit yozilgan"],
      "Menda bitta kadr bor: [tavsif]. Uning kayfiyati: [kayfiyat]. Shu kayfiyatga mos 3 ta kamera harakatini tanla: inglizcha atamasi, o'zbekcha tushuntirishi, tomoshabin nimani his qiladi, qayerda buzilishi mumkin. Har biriga bir gapli inglizcha prompt yoz.",
      [
        ["Nega Kling'ga alohida obuna olmaymiz?", ["U yomon", "Higgsfield ichida bor", "U yopilgan"], 1, "Bir vosita uchun ikki marta to'lanmaydi."],
        ["Obuna olgan kuni nima qilasiz?", ["Avtomatik uzaytirishni o'chiraman", "Hamma kreditni sarflayman", "Yillikka o'taman"], 0, "Oy oxirida unutib to'lab qo'ymaysiz."]
      ]
    ),
    L(
      "Reklama va operator bilan ishlash",
      "Claude, Nano Banana, Veo",
      "Reklama uch savolga javob beradi: bu nima, menga foydasi nima, hozir nima qilay? Haqiqiy odam yoki mahsulot kerak bo'lsa, operator chaqiriladi. Sizning ishingiz unga aniq topshiriq yozish va materialini AI bilan boyitish.",
      ["Muammo, yechim, chaqiriq", "Operatorga bir sahifalik topshiriq", "Haqiqiy va AI kadrni birlashtirish"],
      ["Haqiqiy kichik biznes tanlang va egasidan ruxsat oling.", "3 xil ilgakli 20 soniyalik ssenariy yozing.", "Qaysi kadr AI, qaysi biri haqiqiy bo'lishini belgilang.", "«Operator topshirig'i» skilli bilan kadrlar ro'yxatini tuzing: plan, yorug'lik, format, muddat.", "Tayyor material bilan bitta aralash kadr sinang. Hozircha operator yollash shart emas."],
      "Operatorga topshiriqni PDF qilib va bitta aralash kadr yoki rolikni yuklang. Fayl bitta bo'lsa, ikkinchisini havola qiling.",
      "PDF yoki MP4, ikkinchisi havola",
      ["Topshiriqni begona odam ham tushunadi", "AI va haqiqiy kadr ajratilgan", "Mahsulot haqida yolg'on yo'q"],
      "Mana 20 soniyalik reklama ssenariysi: [ssenariy]. Operator uchun bir sahifalik topshiriq yoz. Jadval: kadr raqami, plan, kamera harakati, yorug'lik, necha soniya, nima uchun kerak. Alohida: format 9:16, 4K, 50 yoki 60 kadr, har kadrdan 3 dubl, toza fonli kadrlar. Bir kunlik ishga sig'masa, qaysi kadrni AI bilan qilishni ayt.",
      [
        ["Mahsulotni AI bilan chiroyliroq qilib o'zgartirsa bo'ladimi?", ["Ha, sotuv oshadi", "Bir oz bo'lsa mayli", "Yo'q, xaridor aldanadi"], 2, "Fonni o'zgartirish mumkin, mahsulotning o'zini emas."],
        ["Operator topshirig'ida nima bo'lishi shart?", ["Kadr, plan, yorug'lik, format", "Faqat «chiroyli oling»", "Faqat narx"], 0, "Aniq topshiriq qayta syomkadan qutqaradi."]
      ]
    ),
    L(
      "Boss: 3 xil video",
      "Higgsfield, Veo, CapCut",
      "Buyurtmachi «menga klip kerak» yoki «multfilmdek bo'lsin» deydi. Turli janrni qilib ko'rgan odam ikkilanmaydi. Ro'yxatdan 3 tasini tanlang.",
      ["Janr qoidalarini topish", "Tez va arzon ishlab chiqarish", "Portfolio yig'ish"],
      ["3 tur tanlang: reklama, UGC uslubi, musiqali klip, multfilm, tushuntiruvchi, avatar boshlovchi, kino treyleri, imidj rolik.", "Har turdan 3 ta yaxshi namuna topib, Claude bilan qoidasini yozing.", "Har biriga 15-20 soniyalik ssenariy va 3-4 kadr tayyorlang.", "Uchalasini yarating va montaj qiling.", "Eng kuchlisini portfolio uchun belgilang."],
      "3 ta videoni bitta faylga ulab yoki eng yaxshisini yuklab, papka havolasini qo'shing. Izohga har turning 3 ta qoidasini yozing.",
      "MP4 video",
      ["3 xil tur aniq ajraladi", "Har biri 15-20 soniya", "Janr qoidalari yozilgan", "Kredit byudjetidan oshmagan"],
      "Men [video turi] qilmoqchiman. Mana 3 ta namuna tavsifi: [tavsiflar]. Shu janrning 5 ta qoidasini chiqar: tempi, kadrlari, ovozi, rangi, yakuni. Keyin [mavzu] uchun 15 soniyalik reja yoz: 4 kadr, har birida bitta harakat. Eng ko'p uchraydigan 2 ta xatoni ham ayt.",
      [["Yangi janrni nimadan boshlaysiz?", ["Darhol kredit sarflashdan", "Namunadan qoidasini chiqarishdan", "Yangi obunadan"], 1, "Qoidasini bilsangiz, kamroq urinish ketadi."]]
    )
  ] },
  { name: "Kino va karyera", color: "ink", month: 3, weeks: "10-12-hafta", goal: "O'z filmi, mijozga javob beradigan boti va birinchi takliflari bilan bozorga chiqish.", project: "60-90 soniyalik film va himoya", lessons: [
    L(
      "Telegram kanal va mijoz boti",
      "Telegram, Make",
      "Ishingizni ko'rsatmasangiz, sizni hech kim topmaydi. Telegram kanal vitrina bo'ladi, bot esa sotuvchi: yozgan odamga darrov javob beradi va sizga xabar yetkazadi. Kod kerak emas.",
      ["Portfolio kanali", "BotFather bilan bot ochish", "Make'da avtomatik javob"],
      ["Portfolio kanalini oching va 3 ta eng yaxshi ishingizni joylang.", "@BotFather orqali bot yarating. Bot tokeni parol bilan teng: hech kimga yubormang.", "Make'da bepul akkaunt oching va botni ulang.", "Avtomatik javob va sizga xabar uzatishni qo'shing.", "Do'stingizdan botga yozishini so'rang, keyin bot manzilini kanal va Instagram tavsifiga qo'ying."],
      "Do'stingiz bot bilan yozishgan va sizga xabar kelgan ekran rasmlarini yuklang. Kanal havolasini qo'shing.",
      "Ekran rasmlari va havola",
      ["Bot o'zi javob bergan", "Mijoz xabari sizga yetib kelgan", "Rasmda token ko'rinmaydi", "Kanalda 3 ta ish bor"],
      "Men AI video qilaman. Telegram botim yangi yozgan odamga avtomatik yuboradigan javob matnini yoz. Ichida: salomlashish, bir gapda nima qilishim, ishlarim havolasi [kanal], bitta oson savol va qachon o'zim javob berishim. 40 so'zgacha, samimiy, va'dasiz. 3 xil variant ber. Keyin mijoz berishi mumkin bo'lgan 5 ta savolga qisqa javob namunasini yoz.",
      [
        ["Bot tokenini kimga berasiz?", ["Do'stimga", "Hech kimga", "Kanalga yozaman"], 1, "Token qo'lga tushsa, botni begona odam boshqaradi."],
        ["Bot mijozga nima uchun kerak?", ["Darrov javob olishi uchun", "Videoni o'zi yaratishi uchun", "Narxni oshirish uchun"], 0, "Siz uxlab yotganingizda ham odam javobsiz qolmaydi."]
      ]
    ),
    L(
      "Portfolio, narx va birinchi mijoz",
      "Claude Artifacts",
      "Mijoz diplomni emas, ishni ko'radi. Narx taxmin emas, hisob: vaqt, kredit, tuzatish va foyda. Nechta tuzatish kirishini yozmasangiz, ular cheksiz bo'ladi.",
      ["5 ta ishli portfolio sahifasi", "Tannarx va 3 ta paket", "Halol murojaat xati"],
      ["Eng yaxshi 5 ishingiz bilan portfolio artefaktini yarating.", "Hisoblagichingizda bitta Reels tannarxini toping.", "3 ta paket tuzing: nima kiradi, nechta tuzatish, muddat, narx.", "«Mijoz taklifi» skilli bilan 5 ta mahalliy biznesga alohida murojaat yozing.", "3 tasiga yuboring va javobini jadvalga yozing."],
      "Portfolio havolasi va 3 ta paket hamda yuborilgan murojaatlar ko'ringan faylni yuklang. Begona odamlarning shaxsiy ma'lumotini yopib qo'ying.",
      "PDF yoki ekran rasmi, havola",
      ["5 ta ish tavsifi bilan", "Narx hisob bilan chiqqan", "3 ta murojaat yuborilgan", "Yolg'on va'da yo'q"],
      "Biznes: [nomi, nima qiladi, sahifasida o'zim ko'rgan bitta aniq narsa]. Unga 5 gapgacha samimiy murojaat yoz: shu aniq narsa, bitta foydali video g'oyasi va oddiy savol bilan tugasin. Bo'rttirish, natijaga kafolat va soxta mijoz fikri bo'lmasin. Men AI bilan ishlashimni ochiq ayt.",
      [
        ["Kelishuvda nimani albatta yozasiz?", ["Kamera rusumini", "Tuzatishlar soni va muddatni", "Hech narsani"], 1, "Aks holda ish hech qachon tugamaydi."],
        ["Tajribangiz kam bo'lsa nima deysiz?", ["10 yillik tajriba bor", "Mijozlarimni aytolmayman", "Mana o'quv ishlarim va jarayonim"], 2, "Rost gap ishonch beradi."]
      ]
    ),
    L(
      "Boss: film va himoya",
      "Hammasi",
      "Uch oy oldin papka ochgandingiz. Endi o'z filmingizni ko'rsatasiz. Bu bosqichga uch hafta beriladi: reja, ishlab chiqarish va premyera.",
      ["Film rejasi va kredit byudjeti", "Butun jarayonni boshqarish", "Ishini himoya qilish"],
      ["Film g'oyasini, ssenariysini va 12-15 kadrli raskadrovkasini tugating.", "Kredit jadvalini tuzib, o'qituvchiga ko'rsating.", "Kadrlarni yarating, ovoz va musiqa qo'shing, montaj qiling.", "Titr qo'ying: AI vositalari va yordam berganlar.", "Premyera qiling: 7 daqiqada vazifa, qarorlar, xatolar va saboqni ayting.", "Keyingi 3 oylik rejangizni yozing."],
      "60-90 soniyalik filmni yuklang. Izohga yozing: g'oya, eng qiyin qaror, jami xarajat va keyingi 3 oylik reja.",
      "MP4 video",
      ["60-90 soniya", "Hikoya so'zsiz ham tushunarli", "Ovoz, rang va uslub yaxlit", "Titr va AI belgisi bor", "Himoya o'tkazilgan"],
      "Mana film g'oyam: [g'oya]. Menda [n] kredit va [n] kun bor. Prodyuser sifatida ishlab chiqarish rejasini tuz: 12-15 kadr, har birining usuli, urinishlari, krediti, kuni va xavfi. 20 foiz zaxira qoldir. Reja sig'masa, qaysi kadrni qisqartirsam hikoya buzilmasligini ayt.",
      [["Film rejasida qancha zaxira qoladi?", ["Umuman qolmaydi", "Kamida 20 foiz", "90 foiz"], 1, "Qiyin kadrlar har doim kutilganidan ko'p urinish oladi."]]
    )
  ] }
];
var TEXT = deep({ ...matn1_default, ...matn2_default, ...matn3_default });
var LESSONS = [];
var STAGES = deep(raw).map((s, i) => ({ ...s, n: i + 1, lessons: s.lessons.map((l, j) => {
  const id = LESSONS.length + 1, o = { ...l, ...TEXT[id], id, stage: i + 1, boss: j === 2 };
  LESSONS.push(o);
  return o;
}) }));
var lesson = (id) => LESSONS[id - 1];
var TOTAL = LESSONS.length;
var GLOSSARY = deep([
  ["Prompt", "AI ga bergan topshirig'ingiz matni.", 4],
  ["Namuna (few-shot)", "AI uslubni ushlab olishi uchun ko'rsatilgan 3-5 ta misol.", 5],
  ["Prompt zanjiri", "Katta ishni ketma-ket kichik promptlarga bo'lish.", 7],
  ["Loyiha (Project)", "Qoida va hujjatlar saqlanadigan alohida ish xonasi.", 10],
  ["Konnektor", "Claude'ni Drive kabi dasturlarga ulaydigan ko'prik.", 10],
  ["Artefakt", "Claude yasagan, ochib ishlatsa bo'ladigan tayyor buyum.", 11],
  ["Skill", "Claude'ga yozib berilgan retsept: ishni qanday qilish kerakligi.", 11],
  ["Ilgak (hook)", "Tomoshabinni to'xtatadigan birinchi 2-3 soniya.", 14],
  ["Plan", "Kadr masofasi: umumiy, o'rta, yirik.", 16],
  ["Uslub pasporti", "Hamma kadr bir filmdek chiqishi uchun qisqa tavsif.", 17],
  ["Raskadrovka", "Videoning kadrma-kadr rejasi.", 18],
  ["Kredit", "Har bir rasm yoki video uchun sarflanadigan ball.", 19],
  ["Uzluksizlik", "Kiyim, yorug'lik va yo'nalish kadrdan kadrga o'zgarmasligi.", 20],
  ["J va L kesish", "Ovoz tasvirdan sal oldin yoki keyin almashadigan kesish.", 23],
  ["UGC", "Oddiy odam o'zi olgandek ko'rinadigan video.", 27],
  ["Bot tokeni", "Telegram botning maxfiy kaliti. Parol bilan teng.", 28]
]);

// public/tools.js
var TOOLS = deep([
  { id: "claude", name: "Claude Pro", price: 20, from: 13, pays: 2, use: "Prompt, ssenariy, skill, tahlil", free: "Loyiha, artefakt va skill bepul tarifda ham ishlaydi. Faqat limit yetmay qolsa oling.", stop: "Kursdan keyin ham asosiy ish quroli.", url: "https://claude.com/pricing" },
  { id: "google", name: "Google AI Pro", price: 19.99, from: 19, pays: 2, use: "Veo video va Nano Banana rasm, ikkalasi bitta obunada", free: "16-18-darslar bepul limitda. Flow'da har kuni 50 bepul kredit bor.", stop: "Film tugagach, ish bo'lmasa to'xtating.", url: "https://one.google.com/about/google-ai-plans/" },
  { id: "eleven", name: "ElevenLabs Starter", price: 6, from: 22, pays: 2, use: "Ovoz, musiqa, effekt", free: "Vazifalar uchun bepul kredit yetishi mumkin, lekin unda tijorat huquqi yo'q.", stop: "Film ovozi tayyor bo'lgach to'xtating.", url: "https://elevenlabs.io/pricing" },
  { id: "higgs", name: "Higgsfield Starter", price: 19, from: 25, pays: 1, use: "Kling, Seedance va boshqa modellar, kamera harakatlari", free: "Kerak bo'lgan haftadan oldin olmang.", stop: "Faqat 1 oy. Olgan kuningiz avtomatik uzaytirishni o'chiring.", url: "https://higgsfield.ai/pricing" },
  { id: "capcut", name: "CapCut", price: 0, from: 23, pays: 0, use: "Montaj va subtitr", free: "Bepul versiya kurs uchun yetadi.", stop: "Pro faqat mijoz ishi talab qilsa.", url: "https://www.capcut.com" },
  { id: "make", name: "Make va Telegram bot", price: 0, from: 28, pays: 0, use: "Mijozga avtomatik javob berish", free: "Bepul tarifda oyiga 1 000 kredit va 2 ta faol ssenariy.", stop: "Bepul qoladi.", url: "https://www.make.com/en/pricing" }
]);
var SKIP = deep([
  ["Kling, Seedance", "Higgsfield ichida bor."],
  ["Midjourney", "Nano Banana Google obunasiga kiradi."],
  ["Suno", "Musiqani ElevenLabs'da yaratamiz."],
  ["HeyGen", "Avatar kerak bo'lsa, avval bepul tarifida sinang."],
  ["Yillik tariflar", "Vositalar tez o'zgaradi, faqat oylik oling."]
]);
var TOTAL_COST = TOOLS.reduce((s, t) => s + t.price * t.pays, 0);

// public/skills.js
var S = (id, name, from, what, when, steps, out, rules) => ({ id, name, from, what, when, steps, out, rules });
var SKILLS = deep([
  S(
    "prompt-ustasi",
    "Prompt ustasi",
    11,
    "Oddiy promptni kuchli promptga aylantiradi.",
    "Foydalanuvchi promptini yaxshilash, tuzatish yoki noldan yozishni so'raganda",
    ["Prompt qaysi vosita uchunligini aniqla: Claude, rasm, video yoki ovoz.", "Yetishmagan muhim ma'lumot bo'lsa, ko'pi bilan 3 ta savol ber.", "Matn uchun rol, vaziyat, vazifa, shart, ko'rinish tartibida yoz. Rasm uchun: obyekt, harakat, joy, kadr, yorug'lik, uslub. Video uchun: kamera, qahramon, bitta harakat, joy, uslub, ovoz.", "Noaniq so'zlarni raqam yoki aniq belgiga almashtir.", "«Qilma» larni «shunday qil» ga aylantir."],
    "Tayyor prompt, keyin nima o'zgargani va nega: 3 ta qisqa band.",
    ["Foydalanuvchi aytmagan faktni qo'shma, o'rniga [qavs] qoldir.", "Rasm va video promptini ingliz tilida yoz, o'zbekcha izoh ber."]
  ),
  S(
    "video-tekshiruvchi",
    "Video tekshiruvchi",
    11,
    "Ssenariy yoki videoni topshirishdan oldin tekshiradi.",
    "Foydalanuvchi ssenariy, subtitr yoki video rejasini tekshirishni so'raganda",
    ["Mezonlar bo'yicha 1 dan 5 gacha bahola: ilgak, tushunarlilik, uzunlik, til, yakun.", "Imlo va o', g' harflarini tekshir.", "Xavflarni tekshir: yolg'on va'da, rozilik, mualliflik huquqi, AI belgisi.", "Har kamchilik uchun aynan qaysi joy ekanini va yangi variantini yoz."],
    "Jadval: mezon, ball, muammo, tuzatish. Oxirida: chiqarsa bo'ladimi yoki yo'q.",
    ["Kamchilik bo'lmasa, o'ylab topma.", "Videoning o'zini ko'rmagan bo'lsang, buni ayt."]
  ),
  S(
    "raqobat-tahlili",
    "Raqobat tahlili",
    13,
    "Raqobatchi videolar jadvalidan qonuniyat chiqaradi.",
    "Foydalanuvchi raqobatchi postlari, Reels yoki reklamalarini tahlil qilishni so'raganda",
    ["Jadval ustunlarini tekshir: havola, ko'rishlar, birinchi 3 soniya, mavzu, uzunlik, chaqiriq. Yetishmasa, so'ra.", "Eng ko'p ko'rilgan uchdan birini qolganlari bilan solishtir.", "Takrorlangan ilgak, mavzu va uzunlikni top. Har xulosa yoniga nechta misol tasdiqlashini yoz.", "Hech kim qilmayotgan bo'sh joyni ayt."],
    "3 ta xulosa, 5 ta o'ziga xos g'oya va bitta sinov taklifi.",
    ["Faqat berilgan ma'lumotga tayan.", "Misol kam bo'lsa, xulosa taxmin ekanini ayt.", "Raqobatchi matnini ko'chirma."]
  ),
  S(
    "ssenariy-ustasi",
    "Ssenariy ustasi",
    14,
    "Qisqa video ssenariysini jadval qilib yozadi.",
    "Foydalanuvchi Reels, reklama yoki qisqa video ssenariysini so'raganda",
    ["Tomoshabin, maqsad va uzunlikni bil. Bilmasang, so'ra.", "Istak, to'siq va o'zgarishni bir gapdan yoz.", "Birinchi 3 soniyaga ilgak yoz.", "Kadrlarga bo'l: har kadrda bitta harakat, 4-8 soniya.", "Og'zaki o'zbek tilida yoz. Soniyasiga taxminan 2 so'z hisobla."],
    "Jadval: soniya, kadr, matn, ovoz. Keyin ilgakning 5 varianti: savol, kutilmagan holat, raqam, xato, va'da.",
    ["Reklama qoliplarini ishlatma: «sifatli va hamyonbop» kabi.", "Mahsulot haqida berilmagan va'dani yozma."]
  ),
  S(
    "kadr-prompti",
    "Kadr prompti",
    16,
    "Sahnadan Nano Banana uchun inglizcha rasm prompti yozadi.",
    "Foydalanuvchi AI rasm, kadr yoki muqova uchun prompt so'raganda",
    ["Sahnani bir gapda aniqlashtir.", "Tartib bilan yoz: subject, action, location, shot type, lighting, style.", "Uslub pasporti yoki qahramon tavsifi berilgan bo'lsa, so'zma-so'z takrorla.", "Tahrir bo'lsa, bitta o'zgarish yoz va «keep everything else unchanged» bilan yakunla."],
    "Bitta inglizcha abzats (60 so'zgacha), o'zbekcha tarjima, yorug'likning 2 ta boshqa varianti.",
    ["Inkor so'z o'rniga xohlangan holatni tasvirla.", "Tirik rassom ismini va haqiqiy odamni ruxsatsiz yozma."]
  ),
  S(
    "raskadrovka",
    "Raskadrovka",
    18,
    "Ssenariyni kadrma-kadr rejaga va promptlarga aylantiradi.",
    "Foydalanuvchi storyboard yoki raskadrovka so'raganda",
    ["Ssenariyni so'ralgan songa bo'l, aytilmasa 8 kadr.", "Har kadrga plan turi, kamera va bitta harakat ber.", "Ketma-ket ikkita bir xil plan bo'lmasin.", "Uslub va qahramon tavsifini har promptda takrorla.", "Uzluksizlikni tekshir: kiyim, yo'nalish, yorug'lik."],
    "Jadval: kadr, soniya, plan, inglizcha rasm prompti, videodagi harakat, o'zbekcha izoh.",
    ["Bir kadrga ikki harakat yozma.", "Qiyin kadr yoniga soddaroq variant ber."]
  ),
  S(
    "veo-prompti",
    "Veo prompti",
    19,
    "Kadrdan Veo uchun inglizcha video prompti yozadi.",
    "Foydalanuvchi Veo, Flow, Higgsfield yoki boshqa AI video uchun prompt so'raganda",
    ["Tartib bilan yoz: camera movement and shot, subject, one action, location, style and light.", "Alohida qatorda ovoz: ambient sound, sound effect. Gap bo'lsa, qo'shtirnoqda va kim aytishi bilan.", "Birinchi kadr rasmi bo'lsa, faqat harakat va kamerani tasvirla.", "Buzilishi mumkin bo'lgan joyni top va soddaroq variant yoz."],
    "Asosiy prompt, soddaroq prompt, xavfli joylar ro'yxati.",
    ["Bitta kadrda bitta harakat.", "Kredit narxini taxmin qilma, vosita oynasidan qarashni ayt."]
  ),
  S(
    "ovoz-matni",
    "Ovoz matni",
    22,
    "Matnni AI ovoz to'g'ri o'qiydigan qiladi.",
    "Foydalanuvchi ovoz, diktor yoki ElevenLabs uchun matn tayyorlashni so'raganda",
    ["Gaplarni 12 so'zgacha qisqartir.", "Raqam, sana va qisqartmalarni so'z bilan yoz.", "Pauza joyiga vergul, nuqta yoki [pause] qo'y.", "Noto'g'ri o'qilishi mumkin so'zlarga eshitilishiga yaqin yozilish ber."],
    "Tayyor matn, taxminiy davomiyligi, xavfli so'zlar jadvali.",
    ["Ma'noni o'zgartirma.", "Haqiqiy odam ovozini nusxalash so'ralsa, yozma rozilik borligini so'ra."]
  ),
  S(
    "operator-topshirigi",
    "Operator topshirig'i",
    26,
    "Operator uchun bir sahifalik kadrlar ro'yxatini tuzadi.",
    "Foydalanuvchi operatorga topshiriq, shot list yoki syomka rejasini so'raganda",
    ["Ssenariydan haqiqiy olinishi shart kadrlarni ajrat, qolganini AI ga qoldir.", "Kadrlarni joy va yorug'lik bo'yicha guruhla.", "Har kadrga plan, harakat, soniya va maqsad yoz.", "Texnik talab qo'sh: format, sifat, dubllar soni, toza fonli kadrlar.", "Bir kunga sig'ishini tekshir."],
    "Bir sahifa: maqsad, jadval, texnik talab, topshirish usuli va muddati.",
    ["Operator bilmaydigan AI atamasini ishlatma.", "Sig'masa, qaysi kadrni olib tashlashni ayt."]
  ),
  S(
    "mijoz-taklifi",
    "Mijoz taklifi",
    29,
    "Biznesga halol murojaat va bir sahifali taklif yozadi.",
    "Foydalanuvchi mijozga xat, taklif yoki paket narxini yozishni so'raganda",
    ["Biznes haqida foydalanuvchi o'zi ko'rgan bitta aniq narsani so'ra.", "Murojaatni 5 gapgacha yoz va oddiy savol bilan tugat.", "Taklifda: muammo, yechim, nima kiradi, tuzatishlar soni, muddat, narx.", "Narx berilmagan bo'lsa, hisoblash uchun vaqt, kredit va foydani so'ra."],
    "Qisqa murojaat va bir sahifali taklif.",
    ["Natijaga kafolat berma.", "Soxta mijoz fikri yoki raqam yozma.", "AI ishlatilishini yashirma."]
  )
]);

// public/engine.js
var MAX_FILES = 6;
var Bad = class extends Error {
};
var need = (ok, msg) => {
  if (!ok) throw new Bad(uz(msg));
};
var text = (v, max, msg) => {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  if (msg) need(s, msg);
  return s;
};
var link = (v) => {
  const s = text(v, 1e3);
  if (!s) return "";
  let u;
  try {
    u = new URL(s);
  } catch {
    need(false, "Havola to'liq bo'lsin: https:// bilan boshlansin.");
  }
  need(u.protocol === "https:" || u.protocol === "http:", "Havola https:// bilan boshlansin.");
  return u.href;
};
var sent = (p) => !!p?.sub;
var passed = (p) => p?.sub?.status === "ok";
function lockReason(prog, id) {
  if (id === 1) return "";
  const prev = lesson(id - 1);
  if (!sent(prog[prev.id])) return uz(`Avval ${prev.id}-dars ishini yuklang.`);
  if (prev.boss) {
    if (!passed(prog[prev.id])) return uz(`${prev.stage}-bosqichning boss vazifasi qabul qilinishi kerak.`);
    const back = STAGES[prev.stage - 1].lessons.find((l) => prog[l.id]?.sub?.status === "back");
    if (back) return uz(`${back.id}-dars ishini tuzatib, qayta yuklang.`);
  }
  return "";
}
var isOpen = (prog, id) => sent(prog[id]) || !lockReason(prog, id);
var progOf = (store, sid) => Object.fromEntries(store.all("progress").filter((p) => p.sid === sid).map((p) => [p.lid, p]));
var toolsOf = (store, sid) => Object.fromEntries(store.all("tool").filter((t) => t.sid === sid).map((t) => [t.tool, t]));
var pub = (f) => ({ id: f.id, name: f.name, type: f.type, size: f.size });
var person = (store, s) => {
  const progress = Object.fromEntries(Object.entries(progOf(store, s.id)).map(([id, p]) => [
    id,
    // asl yozuv o'zgarmasin, nusxa qaytadi
    p.sub ? { ...p, sub: { ...p.sub, files: p.sub.files.map((f) => store.get("file", f)).filter(Boolean).map(pub) } } : p
  ]));
  return { id: s.id, name: s.name, goal: s.goal || 0, at: s.at, progress, tools: toolsOf(store, s.id) };
};
function view(store, user, now) {
  const meta = Object.fromEntries(store.all("meta").map((m) => [m.id, m]));
  if (user.role === "teacher") return { role: "teacher", meta, now, students: store.all("student").filter((s) => !s.archived).map((s) => person(store, s)) };
  const { progress, tools, ...me } = person(store, store.get("student", user.id));
  return { role: "student", meta, now, me, progress, tools };
}
var canUpload = (store, user, lid) => {
  need(user.role === "student" && lesson(lid), "Bunday dars yo'q.");
  const prog = progOf(store, user.id);
  need(isOpen(prog, lid) && !passed(prog[lid]), "Bu darsga hozir fayl yuklab bo'lmaydi.");
};
function act(store, user, action, a, ctx) {
  const save = (p) => store.put("progress", `${p.sid}:${p.lid}`, p);
  const validLesson = (v) => {
    need(Number.isInteger(v) && lesson(v), "Bunday dars yo'q.");
    return lesson(v);
  };
  if (user.role === "student") {
    if (action === "goal") {
      need([2, 3, 4].includes(a.n), "Haftalik maqsadni tanlang.");
      return store.put("student", user.id, { ...store.get("student", user.id), goal: a.n });
    }
    const prog = progOf(store, user.id);
    if (action === "tool") {
      const t = TOOLS.find((x) => x.id === a.tool), key = user.id + ":" + a.tool;
      need(t, "Bunday vosita yo'q.");
      if (!a.on) return store.del("tool", key);
      need(isOpen(prog, t.from), `Hali olmang: bu ${t.from}-darsda kerak bo'ladi.`);
      const price = Number(a.price);
      need(Number.isFinite(price) && price >= 0 && price < 1e4, "To'lagan narxingizni dollarda yozing.");
      return store.put("tool", key, { sid: user.id, tool: t.id, price: Math.round(price * 100) / 100, at: ctx.now });
    }
    const l = validLesson(a.lid);
    const p = prog[l.id] || { sid: user.id, lid: l.id, step: 0 };
    need(isOpen(prog, l.id), lockReason(prog, l.id));
    if (action === "step") {
      need(a.step === p.step + 1 && a.step <= l.steps.length, "Qadamlarni ketma-ket bajaring.");
      return save({ ...p, step: a.step });
    }
    if (action === "quiz") {
      need(Array.isArray(a.answers) && a.answers.length === l.quiz.length, "Hamma savolga javob bering.");
      need(p.step >= l.steps.length, "Avval amaliyotni tugating.");
      const score = l.quiz.filter((q, i) => q[2] === a.answers[i]).length;
      return save({ ...p, quiz: p.quiz || { score, total: l.quiz.length } });
    }
    if (action === "submit") {
      need(p.step >= l.steps.length, "Avval amaliyotni tugating.");
      need(p.quiz, "Avval testni ishlang.");
      need(!passed(p), "Bu ish allaqachon qabul qilingan.");
      const files = Array.isArray(a.files) ? [...new Set(a.files.map(String))] : [], h = link(a.link);
      need(files.length <= MAX_FILES, `Ko'pi bilan ${MAX_FILES} ta fayl yuklang.`);
      need(files.every((id) => store.get("file", id)?.sid === user.id), "Fayl topilmadi. Qaytadan yuklang.");
      need(files.length || h, "Ishingizni yuklang yoki havolasini qo'ying. Ishsiz keyingi dars ochilmaydi.");
      return save({
        ...p,
        doneAt: p.doneAt || ctx.now,
        sub: { files, text: text(a.text, 8e3), link: h, at: ctx.now, status: "wait", stars: 0, comment: p.sub?.comment || "", tries: (p.sub?.tries || 0) + 1 }
      });
    }
  }
  if (user.role === "teacher") {
    const student = () => {
      const s = store.get("student", String(a.sid));
      need(s && !s.archived, "O'quvchi topilmadi.");
      return s;
    };
    if (action === "addStudent") {
      const code2 = ctx.code();
      const s = { id: ctx.id(), name: text(a.name, 80, "O'quvchi ismini yozing."), code: ctx.hash(code2), at: ctx.now };
      store.put("student", s.id, s);
      return { code: code2, name: s.name };
    }
    if (action === "newCode") {
      const s = student(), code2 = ctx.code();
      store.put("student", s.id, { ...s, code: ctx.hash(code2) });
      return { code: code2, name: s.name, reset: s.id };
    }
    if (action === "archive") {
      const s = student();
      store.put("student", s.id, { ...s, archived: true });
      return { reset: s.id };
    }
    if (action === "review") {
      const l = validLesson(a.lid), s = student(), p = store.get("progress", `${s.id}:${l.id}`);
      need(p?.sub?.status === "wait", "Bu ish allaqachon tekshirilgan.");
      const comment = text(a.comment, 2e3, a.ok ? "" : "Nimani tuzatish kerakligini yozing.");
      const stars = a.ok ? a.stars : 0;
      need(!a.ok || [1, 2, 3].includes(stars), "1 dan 3 gacha yulduz tanlang.");
      return save({ ...p, sub: { ...p.sub, status: a.ok ? "ok" : "back", stars, comment, reviewedAt: ctx.now } });
    }
    if (action === "meta") {
      const l = validLesson(a.lid);
      return store.put("meta", String(l.id), { id: l.id, video: link(a.video), note: text(a.note, 2e3) });
    }
  }
  need(false, "Bunday amal yo'q.");
}

// supabase/kurs.src.js
var env = (k) => Deno.env.get(k) || "";
var API = env("SUPABASE_URL") + "/storage/v1";
var BUCKET = "ishlar";
var KEY = (() => {
  try {
    return JSON.parse(env("SUPABASE_SECRET_KEYS")).default;
  } catch {
    return "";
  }
})() || env("SUPABASE_SERVICE_ROLE_KEY");
var SITES = (env("SITES") || "https://elmuntech.github.io").split(",");
var MAX = 50 * 1048576;
var QUOTA = 900 * 1048576;
var TTL = 60 * 864e5;
var DAY = 864e5;
var sql = postgres(env("SUPABASE_DB_URL"), { max: 2, prepare: false, idle_timeout: 20, onnotice: () => {
} });
var Stop = class extends Error {
  constructor(m, status = 400) {
    super(uz(m));
    this.status = status;
  }
};
var sha = (s) => createHash("sha256").update(s).digest("hex");
var clean = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
var ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var code = () => {
  const c = Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join("");
  return c.slice(0, 4) + "-" + c.slice(4);
};
var pass = (p, salt = randomBytes(16).toString("hex")) => ({ salt, key: scryptSync(p, salt, 32).toString("hex") });
var same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
var ready;
var setup = () => ready ||= (async () => {
  await sql.unsafe(`create schema if not exists kurs;
    create table if not exists kurs.docs(kind text, id text, json jsonb not null, primary key(kind, id));
    alter table kurs.docs enable row level security;
    revoke all on schema kurs from public;`);
  await storage("POST", "/bucket", { id: BUCKET, name: BUCKET, public: false, file_size_limit: MAX }).catch(() => {
  });
})().catch((e) => {
  ready = null;
  throw e;
});
async function storage(method, path, body) {
  const r = await fetch(API + path, { method, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`storage ${method} ${path.split("/")[1]}: ${r.status}`);
  return r.json();
}
var work = (f) => sql.begin(async (t) => {
  await t`select pg_advisory_xact_lock(7301)`;
  const m = /* @__PURE__ */ new Map(), dirty = /* @__PURE__ */ new Set(), k = (a, b) => a + "\n" + b;
  for (const r of await t`select kind, id, json from kurs.docs`) m.set(k(r.kind, r.id), r.json);
  const store = {
    get: (a, b) => m.get(k(a, b)),
    put: (a, b, o) => {
      m.set(k(a, b), o);
      dirty.add(k(a, b));
    },
    del: (a, b) => {
      m.delete(k(a, b));
      dirty.add(k(a, b));
    },
    all: (a) => [...m].filter(([x]) => x.startsWith(a + "\n")).map(([, o]) => o),
    ids: (a) => [...m.keys()].filter((x) => x.startsWith(a + "\n")).map((x) => x.slice(a.length + 1))
  };
  const out = await f(store, t);
  for (const x of dirty) {
    const [a, b] = x.split("\n"), o = m.get(x);
    if (o === void 0) await t`delete from kurs.docs where kind = ${a} and id = ${b}`;
    else await t`insert into kurs.docs values (${a}, ${b}, ${t.json(o)}) on conflict (kind, id) do update set json = excluded.json`;
  }
  return out;
});
function userOf(store, token) {
  const s = /^[a-f0-9]{64}$/.test(token) && store.get("session", sha(token));
  if (!s || s.exp < Date.now()) return null;
  if (s.role === "student") {
    const st = store.get("student", s.id);
    if (!st || st.archived) return null;
  }
  return s;
}
function guard(store, ip) {
  const now = Date.now(), get = (id) => {
    const f = store.get("fail", id);
    return f && f.until > now ? f : { n: 0, until: now + 6e5 };
  }, a = get(ip), b = get("jami");
  if (a.n >= 20 || b.n >= 300) throw new Stop("Juda ko'p urinish bo'ldi. 10 daqiqadan keyin qayta kiring.");
  return () => {
    store.put("fail", ip, { ...a, n: a.n + 1 });
    store.put("fail", "jami", { ...b, n: b.n + 1 });
  };
}
function login(store, b, ip) {
  const bad = guard(store, ip), c = store.get("config", "teacher"), now = Date.now();
  for (const kind of ["session", "fail"]) for (const id of store.ids(kind)) {
    const o = store.get(kind, id);
    if ((o.exp || o.until) < now) store.del(kind, id);
  }
  let user = null;
  if (typeof b.setup === "string") {
    const want = env("SETUP_CODE"), h = sha(clean(b.setup));
    if (want.length >= 8 && same(h, sha(clean(want))) && c?.used !== h) {
      if (typeof b.password !== "string" || b.password.length < 10 || b.password.length > 200) throw new Stop("Parol kamida 10 belgi bo'lsin.");
      store.put("config", "teacher", { ...pass(b.password), used: h });
      for (const id of store.ids("session")) if (store.get("session", id).role === "teacher") store.del("session", id);
      user = { role: "teacher" };
    }
  } else if (typeof b.password === "string") {
    if (c && same(pass(b.password.slice(0, 200), c.salt).key, c.key)) user = { role: "teacher" };
  } else {
    const h = sha(clean(b.code || "")), s = store.all("student").find((x) => !x.archived && x.code === h);
    if (s) user = { role: "student", id: s.id };
  }
  if (!user) {
    bad();
    return null;
  }
  const token = randomBytes(32).toString("hex");
  store.put("session", sha(token), { ...user, exp: now + TTL });
  return { user, token };
}
var KINDS = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  mp4: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  pdf: "application/pdf",
  txt: "text/plain",
  md: "text/plain",
  docx: "application/octet-stream",
  xlsx: "application/octet-stream",
  zip: "application/octet-stream"
};
var pathOf = (f) => `${f.sid}/${f.id}`;
function reserve(store, u, b) {
  canUpload(store, u, b.lid);
  const name = String(b.name || "").replace(/[\x00-\x1f/\\]/g, "").slice(-120), type = KINDS[/\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase()], size = Number(b.size);
  if (!type) throw new Stop("Bu turdagi faylni yuklab bo'lmaydi. Rasm, MP4, MP3, PDF yoki hujjat yuklang.");
  if (!(size > 0)) throw new Stop("Fayl bo'sh.");
  if (size > MAX) throw new Stop("Fayl 50 MB dan katta. Uni Google Drive'ga qo'yib, havolasini yozing.");
  const used = store.all("file").reduce((s, f2) => s + f2.size, 0) + store.all("pend").filter((f2) => f2.at > Date.now() - 2 * 36e5).reduce((s, f2) => s + f2.size, 0);
  if (used + size > QUOTA) throw new Stop("Umumiy joy tugagan. Ishni havola bilan yuboring va o'qituvchiga ayting.");
  const f = { id: randomBytes(12).toString("hex"), sid: u.id, lid: b.lid, name, type, size, at: Date.now() };
  store.put("pend", f.id, f);
  return f;
}
async function confirm(store, t, u, id) {
  const f = store.get("pend", String(id));
  if (!f || f.sid !== u.id) throw new Stop("Fayl topilmadi. Qaytadan yuklang.");
  const [o] = await t`select metadata->>'size' as size from storage.objects where bucket_id = ${BUCKET} and name = ${pathOf(f)}`;
  if (!o) throw new Stop("Fayl yetib kelmadi. Qaytadan yuklang.");
  const done = { ...f, size: Number(o.size) || f.size };
  store.del("pend", f.id);
  store.put("file", f.id, done);
  return done;
}
function unused(store, u, lid) {
  const keep = store.get("progress", `${u.id}:${lid}`).sub.files, gone = [];
  for (const k of ["file", "pend"]) for (const f of store.all(k)) if (f.sid === u.id && f.lid === lid && !keep.includes(f.id)) {
    store.del(k, f.id);
    gone.push(pathOf(f));
  }
  return gone;
}
async function links(ids) {
  if (!ids.length) return {};
  const rows = await sql`select id, json from kurs.docs where kind = 'file' and id in ${sql(ids)}`, old = rows.filter((r) => !(r.json.exp > Date.now() + 36e5));
  if (old.length) {
    const s = await storage("POST", `/object/sign/${BUCKET}`, { expiresIn: 86400, paths: old.map((r) => pathOf(r.json)) });
    for (const r of old) {
      const x = s.find((y) => y.path === pathOf(r.json) && y.signedURL);
      if (!x) continue;
      Object.assign(r.json, { url: API + x.signedURL, exp: Date.now() + DAY });
      await sql`update kurs.docs set json = json || ${sql.json({ url: r.json.url, exp: r.json.exp })} where kind = 'file' and id = ${r.id}`;
    }
  }
  return Object.fromEntries(rows.map((r) => [r.id, r.json.url]));
}
async function withLinks(state) {
  const files = (state.students || [state]).flatMap((s) => Object.values(s.progress)).flatMap((p) => p.sub?.files || []), url = await links(files.map((f) => f.id));
  for (const f of files) f.url = url[f.id];
  return state;
}
async function handle(b, token, ip) {
  if (b.op === "login") {
    const r = await work((s) => {
      const x = login(s, b, ip);
      return x && { token: x.token, state: view(s, x.user, Date.now()) };
    });
    if (!r) throw new Stop(b.setup !== void 0 ? "Bir martalik kod to'g'ri kelmadi yoki ishlatilgan." : "Kod yoki parol to'g'ri kelmadi. Harflarini tekshirib, qayta yozing.");
    return { token: r.token, state: await withLinks(r.state) };
  }
  const need2 = (u) => {
    if (!u) throw new Stop("Qayta kiring.", 401);
    return u;
  };
  if (b.op === "state") return { state: await withLinks(await work((s) => view(s, need2(userOf(s, token)), Date.now()))) };
  if (b.op === "logout") {
    await work((s) => {
      if (userOf(s, token)) s.del("session", sha(token));
    });
    return {};
  }
  if (b.op === "upload") {
    const f = await work((s) => reserve(s, need2(userOf(s, token)), b));
    const { url } = await storage("POST", `/object/upload/sign/${BUCKET}/${pathOf(f)}`, {});
    return { id: f.id, type: f.type, put: API + url };
  }
  if (b.op === "uploaded") {
    const f = await work((s, t) => confirm(s, t, need2(userOf(s, token)), b.id));
    return { file: { id: f.id, name: f.name, type: f.type, size: f.size, url: (await links([f.id]))[f.id] } };
  }
  if (b.op === "act") {
    const r = await work((s) => {
      const u = need2(userOf(s, token));
      const x = act(s, u, b.action, b, { now: Date.now(), id: () => randomBytes(8).toString("hex"), code, hash: (c) => sha(clean(c)) });
      if (x?.reset) {
        for (const id of s.ids("session")) if (s.get("session", id).id === x.reset) s.del("session", id);
      }
      const gone = b.action === "submit" ? unused(s, u, b.lid) : [];
      return { gone, result: x?.code ? { code: x.code, name: x.name } : null, state: view(s, u, Date.now()) };
    });
    if (r.gone.length) await storage("DELETE", `/object/${BUCKET}`, { prefixes: r.gone }).catch((e) => console.error(e.message));
    return { result: r.result, state: await withLinks(r.state) };
  }
  throw new Stop("Topilmadi", 404);
}
Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", h = { "Access-Control-Allow-Origin": SITES.includes(o) ? o : SITES[0], "Access-Control-Allow-Headers": "content-type, x-kurs", "Access-Control-Allow-Methods": "POST", "Access-Control-Max-Age": "86400", Vary: "Origin", "Cache-Control": "no-store" };
  const json = (status, x) => new Response(JSON.stringify(x), { status, headers: { ...h, "Content-Type": "application/json; charset=utf-8" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json(405, { error: "POST" });
  try {
    const raw2 = await req.text();
    if (raw2.length > 65536) throw new Stop("Matn juda uzun.");
    let b;
    try {
      b = JSON.parse(raw2);
    } catch {
    }
    if (!b || typeof b !== "object") throw new Stop("So'rov noto'g'ri.");
    await setup();
    return json(200, await handle(b, req.headers.get("x-kurs") || "", (req.headers.get("x-forwarded-for") || "?").split(",")[0].trim().slice(0, 60)));
  } catch (e) {
    if (e instanceof Stop) return json(e.status, { error: e.message });
    if (e instanceof Bad) return json(400, { error: e.message });
    console.error(e);
    return json(500, { error: uz("Serverda xato bo'ldi. Birozdan keyin qayta urinib ko'ring.") });
  }
});
