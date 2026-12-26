# Mening Yotoqxonam

Yotoqxona uchun onlayn ariza, xonalarga joylashtirish va kechki davomat tizimi.

- **Talaba (veb):** yotoqxona va xonani ko'radi, ariza yuboradi, javobini va davomatini kuzatadi.
- **Admin (veb):** yotoqxona va xonalarni kiritadi, arizani tasdiqlaydi, talabani ko'chiradi yoki chiqaradi, davomat hisobotini yuklab oladi.
- **Talaba (Android):** GPS bilan davomat belgilaydi, to'lov holatini ko'radi, navbat hisoboti va murojaat yuboradi, xabarnomalarni o'qiydi.
- **Qavat sardori (Android):** o'z qavatining davomati, tozaligi, murojaatlari va xabarnomalarini boshqaradi, to'lovlarni faqat ko'radi.
- **Admin (Android):** shu ishlarni barcha qavatlar bo'yicha qiladi, sardor tayinlaydi va qabul qilingan to'lovni qayd etadi.

| Papka | Nima |
| --- | --- |
| `web/` | Next.js 16, TypeScript, Tailwind |
| `app/` | Android ilova (Kotlin, Jetpack Compose) |
| `supabase/migrations/` | Baza sxemasi, ruxsatlar va ish mantig'i |

Muhim qoidalar (kim nimani ko'radi, xona to'lganmi, masofa) bazada tekshiriladi, shuning uchun brauzer yoki ilovani o'zgartirib ularni aylanib o'tib bo'lmaydi. `web` faqat ochiq (anon/publishable) kalitdan foydalanadi. **`service_role` yoki `sb_secret_` kalitini veb yoki Android'ga hech qachon qo'ymang:** build bunday kalitni ko'rsa to'xtaydi, lekin kalit chatga yoki repoga tushib qolsa, uni darhol almashtiring.

## Lokal ishga tushirish

**Windows:** `ishga-tushir.cmd` faylini ikki marta bosing. U Docker'ni, lokal bazani va saytni ochadi, kerak bo'lsa paketlarni o'rnatib, saytni yig'adi. Bazani to'xtatish: `.\ishga-tushir.cmd -Toxtat`.

Qo'lda:

Kerak: Node.js 22+, Docker. Android uchun: Android Studio va JDK 21 (Gradle uni o'zi topadi; bo'lmasa Android Studio, Settings, Build Tools, Gradle bo'limidan yuklab oling).

```bash
npx supabase@3 start
cp web/.env.example web/.env.local
cd web
npm install
npm run dev
```

`npx supabase@3 start` chiqargan ochiq kalitni `web/.env.local` ga yozing. Sayt: http://localhost:3000, tasdiqlash xatlari: http://127.0.0.1:54324.

### Haqiqiy telefonda sinash

`local.properties` ga `supabase.url=http://127.0.0.1:54321` va lokal ochiq kalitni yozib, `./gradlew :app:assembleDebug` ni bajaring. Telefonda USB debugging'ni yoqing, kabelni ulang, `ishga-tushir.cmd` ishlab turganda `telefon.cmd` ni oching: u ilovani o'rnatadi va kabel orqali lokal bazaga ulaydi. Kabel uzilsa, buyruqni qayta bajaring.

### Demo ma'lumot

Ilovaning barcha bo'limlarini to'ldirilgan holda ko'rish uchun (faqat lokal baza, bir marta):

```bash
docker exec -i supabase_db_mening-yotoqxonam psql -U postgres -d postgres -v ON_ERROR_STOP=1 -1 < supabase/demo.sql
```

## Mobil bo'limlar qoidalari

- **Qavat** xona raqamidan olinadi: 103 birinchi, 204 ikkinchi, 1204 o'n ikkinchi qavat. Boshqacha raqamlangan xonalar 1-qavatga tushadi.
- **To'lov** faqat hisob-kitob, ilova pul o'tkazmaydi. Har oy uchun qarz xonaning narxidan hisoblanadi, narxsiz xonada qarz yozilmaydi. Hisob `dormitories.payments_from` sanasidan boshlanadi (standart: migratsiya qo'llangan yoki yotoqxona qo'shilgan oy).
- **Navbat** qavatdagi odam yashaydigan xonalar bo'yicha har kuni bittaga suriladi. Hisobotni shu xona yashovchisi o'sha kuni bir marta topshiradi.
- **Davomatni** admin va sardor qo'lda ham belgilay oladi (o'zinikini emas). Bunday yozuv saytdagi hisobotda "Qo'lda" deb ajratiladi.

## Mijozga o'rnatish

1. **Baza.** Supabase'da yangi loyiha oching, keyin:
   ```bash
   npx supabase@3 login
   npx supabase@3 link --project-ref LOYIHA_ID
   npx supabase@3 db push
   ```
   `seed.sql` faqat demo uchun, `db push` uni yuklamaydi.
2. **Auth sozlamalari** (Supabase paneli, Authentication):
   - Site URL: sayt manzili. Redirect URLs: `https://SAYT/**`
   - Confirm email: yoqilgan. Minimum password length: 8.
   - **O'z SMTP xizmatingizni ulang.** Supabase'ning standart pochtasi sinov uchun, xatlar soni juda cheklangan. Xat matnini Email Templates bo'limida o'zbekchalashtiring.
3. **Sayt.** Vercel'da repo'ni ulab, Root Directory sifatida `web` ni tanlang (yoki o'z Node.js serveringizda `npm ci && npm run build && npm start`). `NEXT_PUBLIC_SUPABASE_URL` va `NEXT_PUBLIC_SUPABASE_ANON_KEY` ni kiriting.
4. **Birinchi admin.** Saytda ro'yxatdan o'ting, emailni tasdiqlang, so'ng SQL Editor'da:
   ```sql
   update public.profiles set role = 'admin' where email = 'ADMIN_EMAIL';
   ```
   Keyingi adminlar saytning "Adminlar" bo'limidan qo'shiladi.
5. **Yotoqxona.** Boshqaruv, Yotoqxonalar: joylashuv, davomat vaqti va xonalarni kiriting. Tizimda hisobi yo'q yashovchilarni xonaning "Hisobsiz" maydoniga yozing.
6. **Android.** `local.properties` ga yozing:
   ```properties
   supabase.url=https://LOYIHA_ID.supabase.co
   supabase.anonKey=OCHIQ_KALIT
   release.storeFile=C:/xavfsiz/joy/release.jks
   release.storePassword=...
   release.keyAlias=...
   release.keyPassword=...
   ```
   `./gradlew :app:bundleRelease` Google Play uchun fayl yaratadi. Imzo faylini repoga qo'shmang va nusxasini saqlang: yo'qolsa, yangi versiya chiqarish muammo bo'ladi.

### Eski bazani yangilash

Avval zaxira nusxa oling. `20260423000000_baseline.sql` eski sxemaning o'zi, uni bajarilgan deb belgilang:

```bash
npx supabase@3 migration repair --status applied 20260423000000
npx supabase@3 db push
```

Yangilash eski `occupied` sonini "Hisobsiz" maydoniga ko'chiradi. Avval tasdiqlangan arizalar avtomatik joylashtirilmaydi.

## Ishga tushirishdan oldin

- [ ] `profiles` jadvalida notanish admin yo'q
- [ ] Haqiqiy telefonda, yotoqxonaning ichida va tashqarisida davomat sinab ko'rildi (hozircha faqat emulatorda sinalgan)
- [ ] Baza zaxirasi yoqilgan va bir marta tiklab ko'rilgan
- [ ] Shaxsiy ma'lumotlarni saqlash joyi yurist bilan tekshirildi: O'zbekiston qonunchiligi fuqarolar ma'lumotini mamlakat ichidagi serverda saqlashni talab qilishi mumkin. Supabase'ni o'z serveringizga ham o'rnatsa bo'ladi.

## Testlar

```bash
cd web
npm run lint
npm test            # baza qoidalari va yordamchi funksiyalar, Docker kerak emas
npm run build
npm run typecheck
npm run test:e2e    # to'liq yo'l brauzerda: lokal Supabase va build kerak
```

`test:e2e` uchun `SUPABASE_ANON_KEY` va `SUPABASE_SERVICE_ROLE_KEY` ni `npx supabase@3 status -o env` dan oling. Android: `./gradlew :app:testDebugUnitTest`.

Baza sxemasi o'zgarsa, tiplarni yangilang:

```bash
npx supabase@3 gen types typescript --local --schema public > web/src/lib/database.types.ts
```

## Cheklovlar

- GPS davomat tajribali firibgarga qarshi to'liq kafolat emas: oddiy soxta joylashuv ilovalari aniqlanadi, lekin root qilingan telefon aldashi mumkin.
- Davomat oralig'i yarim tundan o'tolmaydi (masalan 22:00-01:00).
- Onlayn to'lov, SMS va push xabarnomalar yo'q: xabarnoma ilova ochilganda ko'rinadi. Ariza javobini talaba kabinetida ko'radi.
- To'lov, navbat, tozalik va xabarnoma bo'limlari faqat Android ilovada, saytda yo'q.
- Navbat va tozalik rasmlari kichraytirilib bazada saqlanadi; foydalanuvchi ko'paysa, ularni fayl omboriga ko'chirish kerak.
- Barcha adminlar barcha yotoqxonalarni ko'radi va boshqaradi.
- Interfeys faqat o'zbek tilida.
