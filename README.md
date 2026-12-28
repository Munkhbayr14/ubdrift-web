# ubdrift-web

RC drift машины онлайн дэлгүүр. Next.js (App Router) + Payload CMS 3, Cloudflare Workers (OpenNext) дээр ажиллана.
Payload-ийн `with-cloudflare-d1` template дээр суурилсан.

| Давхарга    | Технологи                                            |
| ----------- | ---------------------------------------------------- |
| Framework   | Next.js 16, TypeScript (strict), Tailwind CSS 4      |
| CMS / Admin | Payload 3 (`/admin`)                                 |
| Hosting     | Cloudflare Workers (Paid) + `@opennextjs/cloudflare` |
| DB          | Cloudflare D1 (`@payloadcms/db-d1-sqlite`)           |
| Media       | Cloudflare R2 (`@payloadcms/storage-r2`)             |

## Шаардлага

- Node.js `^22.23.5` эсвэл `^24.22.3`
- pnpm 12
- Deploy хийхэд: Cloudflare бүртгэл (Workers Paid план — bundle-ийн хэмжээнээс шалтгаалж Free план дээр ажиллахгүй)

## Локалаар ажиллуулах

```bash
pnpm install
cp .env.example .env
# .env доторх PAYLOAD_SECRET-д утга оноо: openssl rand -hex 32
pnpm dev
```

<http://localhost:3000/admin> нээгээд эхний admin хэрэглэгчээ үүсгэнэ.

Локал горимд Cloudflare-т холбогдохгүй. Wrangler (`getPlatformProxy`) D1 болон R2-ийг `.wrangler/state/` дотор эмуляц хийнэ.
Upload хийсэн файл `.wrangler/state/v3/r2/`-д хадгалагдана. Локал өгөгдлийг бүхэлд нь арилгах бол `.wrangler/`-ийг устга.

Dev горимд Payload DB schema-г автоматаар push хийнэ (migration шаардахгүй).

## Script-ууд

| Команд                      | Үүрэг                                                                                         |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm dev`                  | Хөгжүүлэлтийн сервер (локал D1/R2 эмуляцтай)                                                  |
| `pnpm build`                | Next.js production build (локал эмуляц ашиглана, Cloudflare руу холбогдохгүй)                 |
| `pnpm typecheck`            | `tsc --noEmit`                                                                                |
| `pnpm lint`                 | ESLint                                                                                        |
| `pnpm test`                 | Unit тест (vitest), жишээ нь `src/lib/pricing.test.ts`                                        |
| `pnpm seed`                 | **Локал** DB-д жишээ (mock) өгөгдөл оруулна. Зөвхөн хоосон DB-д ажиллана. Доорх "Seed"-ийг үз |
| `pnpm migrate`              | Migration-уудыг **локал** D1 дээр ажиллуулна                                                  |
| `pnpm migrate:create <нэр>` | Config-ийн өөрчлөлтөөс шинэ migration үүсгэнэ (`src/migrations/`)                             |
| `pnpm migrate:status`       | Локал D1 дээрх migration-ийн төлөв                                                            |
| `pnpm run deploy`           | Remote D1 migration + app build + Workers руу deploy                                          |
| `pnpm run deploy:database`  | Зөвхөн remote D1 дээр migration ажиллуулна                                                    |
| `pnpm run deploy:app`       | Зөвхөн OpenNext build + deploy                                                                |
| `pnpm preview`              | OpenNext build-ийг локал `workerd` дээр ажиллуулж үзнэ                                        |
| `pnpm generate:types`       | `cloudflare-env.d.ts` болон `src/payload-types.ts`-ийг дахин үүсгэнэ                          |
| `pnpm generate:importmap`   | Admin-ийн import map-ийг дахин үүсгэнэ (admin компонент нэмсний дараа)                        |

> `pnpm deploy` бол pnpm-ийн өөрийн команд тул deploy хийхдээ заавал `pnpm run deploy` гэж бич.

## Cloudflare binding-ууд (`wrangler.jsonc`)

| Binding                    | Төрөл         | Нөөцийн нэр         | Хэрэглээ                                                                                             |
| -------------------------- | ------------- | ------------------- | ---------------------------------------------------------------------------------------------------- |
| `D1`                       | D1 database   | `ubdrift-web`       | Payload-ийн бүх өгөгдөл. `src/payload.config.ts` → `sqliteD1Adapter({ binding: cloudflare.env.D1 })` |
| `R2`                       | R2 bucket     | `ubdrift-media`     | `media` collection-ийн файлууд. `src/payload.config.ts` → `r2Storage({ bucket: cloudflare.env.R2 })` |
| `ASSETS`                   | Static assets | `.open-next/assets` | OpenNext-ийн статик файлууд                                                                          |
| `NEXT_INC_CACHE_R2_BUCKET` | R2 bucket     | `ubdrift-cache`     | Дэлгүүрийн data cache-ийн утгууд (OpenNext)                                                          |
| `NEXT_TAG_CACHE_D1`        | D1 database   | `ubdrift-web`       | Кэш шинэчлэх тэмдэглэл (`revalidations` хүснэгт, deploy өөрөө үүсгэнэ)                               |
| `IMAGES`                   | Images        | —                   | Зургийг дэлгэцэд тохируулж жижигсгэх (`src/app/img`). Бэлэн хувилбарууд `ubdrift-cache` → `img/`     |
| `FORM_LIMITER`             | Rate limit    | —                   | Нэг IP-ээс минутад 20 захиалга, сэтгэгдэл, төлөв шалгалт (`src/lib/rate-limit.ts`)                   |

`vars.SITE_URL` нь сайтын үндсэн хаяг: canonical, sitemap, OG зураг, имэйлийн холбоосонд орно. Домэйн солиход засна.

Binding-ийн **нэрийг** (`D1`, `R2`) код ашигладаг тул солихгүй. Нөөцийн нэр (`database_name`, `bucket_name`) болон
`database_id`-г өөрийн Cloudflare бүртгэлийн утгаар солино. `cloudflare-env.d.ts` нь `pnpm generate:types:cloudflare`-аар үүсдэг.

Staging орчин хэрэгтэй бол `wrangler.jsonc` доторх `env.staging` жишээг нээгээд `CLOUDFLARE_ENV=staging pnpm run deploy`.

## Дэлгүүрийг admin-аас удирдах

| Сайт дээр                                                             | Admin цэс                               |
| --------------------------------------------------------------------- | --------------------------------------- |
| Нүүрний баннер (зураг/видео, гар утасны хувилбар, дараалал, хугацаа)  | Сайтын нүүр хуудас → Баннер             |
| Нүүрний хэсгүүдийн дараалал, гарчиг, нуух; давуу талууд; доод уриалга | Сайтын нүүр хуудас → Нүүр хуудас угсрах |
| Хэрэглэгчийн бичсэн сэтгэгдлийг сайтад гаргах, нуух, устгах           | Сайтын нүүр хуудас → Сэтгэгдэл          |
| Онцлох, шинэ машин                                                    | Машинууд                                |
| Хямдрал                                                               | Хямдрал                                 |
| Утас, хаяг, лого, зарлал, дэлгүүрийн тайлбар, хүргэлтийн үнэ          | Бусад → Тохиргоо                        |
| Захиалгын мэдэгдэл очих имэйл                                         | Бусад → Тохиргоо                        |

Admin-ы өнгө, хэмжээ `src/app/(payload)/custom.scss`-д, зүүн цэс `src/components/admin/AdminNavLinks.tsx`-д байна:
шинэ collection нэмбэл цэсэнд нь гараар нэмнэ. Хоосон хэсэг сайтад өөрөө нуугдана. Нийтийн өгөгдлийг `storefront` tag-аар кэшилдэг бөгөөд admin-д хадгалах, устгах бүрт
шууд шинэчилнэ (`src/hooks/revalidateStorefront.ts`). Үнэ, хямдралын хугацааг request бүрт тооцно; сагс, checkout кэш ашиглахгүй.

## Захиалга

Төлөв (`src/lib/orders/status.ts`): төлбөр хүлээж буй → төлөгдсөн → бэлтгэж буй → илгээсэн → хүргэгдсэн.

- QPay төлбөр орвол өөрөө "Төлөгдсөн" болж, үлдэгдэл хасагдаж, захиалагч болон admin-д имэйл очно.
- Бэлэн, дансаар авсан бол admin "Төлөгдсөн" болгоно: үлдэгдэл, имэйл адилхан ажиллаж, QPay нэхэмжлэх хаагдана.
- Төлөгдсөн захиалгыг цуцлахад барааг үлдэгдэлд буцаах эсэхийг заавал сонгоно. Цуцалсан захиалгыг сэргээхгүй.
  **Мөнгө буцаалт автомат биш**, QPay merchant эсвэл банкаар өөрөө хийнэ.
- Захиалга доторх "Хэвлэх" товч хүргэлтийн A4 хуудас нээнэ (`/print/orders/<id>`, зөвхөн admin).
- Захиалагч төлвөө `/order/<дугаар>` дээр утсаараа шалгана.
- Цуцалсан захиалгад QPay мөнгө орвол төлөв нь солигдохгүй: тэмдэглэлд нь бичигдэж, admin-д имэйл очно.
- Хүргэгдсэн, цуцалсан, төлөөгүй захиалгыг л устгаж болно.

## Имэйл (Brevo)

1. <https://www.brevo.com> дээр бүртгүүлнэ (үнэгүй багц: өдөрт 300 имэйл).
2. Senders, Domains & Dedicated IPs → Senders дээр илгээгчийн хаягаа нэмж баталгаажуулна.
3. SMTP & API → API Keys дээр түлхүүр үүсгэнэ.
4. `pnpm wrangler secret put BREVO_API_KEY`, `pnpm wrangler secret put EMAIL_FROM` (баталгаажуулсан хаяг).

Хоёулаа хоосон бол имэйл илгээхгүй, захиалга хэвийн явна. Өөрийн домэйнгүй (gmail.com г.м.) илгээгчийн имэйл Spam руу
орж болзошгүй: домэйн авмагц Brevo → Domains дээр DNS бичлэгээр (DKIM, DMARC) баталгаажуулж `EMAIL_FROM`-оо солино.

## Media ба upload

- Workers дээр `sharp` ажилладаггүй тул Payload-д `sharp` тохируулаагүй; `media` collection-д `crop`, `focalPoint`, `imageSizes` ашиглахгүй.
- Бүх media R2 руу орно (`disableLocalStorage` plugin-оор автоматаар тохирно).
- `clientUploads: true`: admin-аас upload хийхэд файл сервер рүү нэг том request болж очихгүй. Браузер файлыг 5MB-ийн
  хэсгүүдэд хувааж `/api/storage-r2-multi-part-upload` endpoint-оор R2 multipart upload хийнэ. Иймээс том видео Workers-ийн
  request body хязгаарт (100MB) тээглэхгүй. Хэсэг бүр Worker-ээр дамжина (presigned URL биш), нэмэлт R2 API key, CORS хэрэггүй.
- Upload хийхээс өмнө admin-ы браузер файлыг багасгана (`MediaShrinkProvider`): зураг 1920px WebP
  (`lib/shrink-image.ts`), видео 720p MP4 (`lib/shrink-video.ts`, `mediabunny`). Байршлын (GPS) мэдээлэл хасагдана.
  Видеог Chrome дээр оруулахыг зөвлөнө. Багасгасны дараа 50MB-аас том файл орохгүй.
- Эх файл `/api/media/file/<filename>` замаар, дэлгэцэд тохирсон хувилбар `/img/<өргөн>/<filename>` замаар уншигдана.
  Cloudflare Images-ийн үнэгүй багц сард 5,000 шинэ хувилбар хийнэ (нэг зураг хамгийн ихдээ 6). Хэтэрвэл эх зураг нь харагдана.

## Орчны хувьсагч, нууц утга

`.env.example`-д бүх хувьсагчийн нэр бий. Локалд `.env` ашиглана (git-д орохгүй).
Production дээр нууц утгыг **зөвхөн** `wrangler secret`-ээр оруулна:

```bash
pnpm wrangler secret put PAYLOAD_SECRET
pnpm wrangler secret put QPAY_USERNAME
pnpm wrangler secret put QPAY_PASSWORD
pnpm wrangler secret put QPAY_BASE_URL         # sandbox: https://merchant-sandbox.qpay.mn
pnpm wrangler secret put QPAY_INVOICE_CODE
pnpm wrangler secret put QPAY_CALLBACK_URL     # https://<домэйн>/api/qpay/callback
pnpm wrangler secret put QPAY_CALLBACK_SECRET  # openssl rand -hex 32
pnpm wrangler secret put BREVO_API_KEY
pnpm wrangler secret put EMAIL_FROM
```

QPay нь callback-ийг интернэтээс дууддаг тул локал сервер рүү ирэхгүй. Төлбөрийн хуудас төлөвөө тогтмол асууж,
сервер `payment/check`-ээр өөрөө шалгадаг тул callback ирээгүй ч төлсөн захиалга "төлөгдсөн" болно.

## Seed (жишээ өгөгдөл)

`pnpm seed` нь `src/seed/`-ийн зохиомол өгөгдлийг оруулна: 3 ангилал, 8 машин (SKU нь `SEED-` угтвартай), 1 хямдрал, баннер, 4 сэтгэгдэл. Зургууд нь код дээр үүсгэсэн placeholder PNG.

- Ангилал, машин, хямдрал, баннер, сэтгэгдлийн аль нэг нь хоосон биш бол юу ч хийлгүй зогсоно.
- Видео баннер нь `seed-assets/banner.mp4` байгаа үед л үүснэ (файлыг өөрөө тавина).
- Дахин seed хийх бол цэвэр DB-ээс эхэл: `.wrangler/`-ийг устгаад `pnpm seed` (schema-г өөрөө push хийнэ; урьдчилж `pnpm migrate` хийвэл алдаа гарна). Ингэвэл admin хэрэглэгч ч устана.
- `pnpm dev` ажиллаж байх үед `.wrangler/`-ийг бүү устга.

## D1 migration

Payload collection/field өөрчлөх бүрт:

```bash
pnpm migrate:create <товч_нэр>   # src/migrations/ дотор .ts + .json үүснэ
```

Үүссэн SQL-ийг review хийгээд commit хийнэ. Migration-ийг **deploy-оос өмнө remote дээр** ажиллуулна
(`pnpm run deploy` үүнийг эхэлж хийдэг):

```bash
pnpm run deploy:database
```

Энэ нь `NODE_ENV=production` горимд `payload migrate`-ийг remote D1 binding-аар ажиллуулж, дараа нь `PRAGMA optimize` хийнэ.

Локал DB дээр migration шалгах бол цэвэр төлвөөс эхэл: `.wrangler/`-ийг устгаад `pnpm migrate`.
Dev горимын schema push болон migration-ийг нэг локал DB дээр холих үед Payload анхааруулга асуудаг.

## Deploy

Анх удаа:

```bash
pnpm wrangler login
pnpm wrangler d1 create ubdrift-web          # гарсан database_id-г wrangler.jsonc-д тавь
pnpm wrangler r2 bucket create ubdrift-media
pnpm wrangler r2 bucket create ubdrift-cache
pnpm wrangler secret put PAYLOAD_SECRET       # QPAY_*-ийг дээрх жагсаалтаар
pnpm run deploy
```

Дараагийн удаа: `pnpm run deploy` (migration → build → deploy).

GitHub руу push хийхэд Cloudflare Workers Builds app-ыг өөрөө deploy хийдэг ч **migration ажиллуулдаггүй**.
Шинэ migration-тай бол push хийхээс өмнө `pnpm run deploy:database` ажиллуулна, эс бөгөөс сайт алдаа өгнө.

## Shopify-аас шилжих

Хуучин холбоосууд 301-ээр шилжинэ (`next.config.ts`):

| Shopify                                                  | Шинэ                      |
| -------------------------------------------------------- | ------------------------- |
| `/products/<handle>`, `/collections/*/products/<handle>` | `/cars/<handle>`          |
| `/collections/<handle>`                                  | `/cars?category=<handle>` |
| `/collections/all`                                       | `/cars`                   |
| `/collections`                                           | `/categories`             |
| `/pages/contact`                                         | `/contact`                |

Машин, ангиллын **slug нь Shopify handle-тай яг ижил** байх ёстой (Shopify admin → Products → Search engine listing → URL handle).

## Production шилжилтийн checklist

Deploy-оос өмнө:

- [ ] `pnpm run deploy:database`: remote D1 migration
- [ ] `pnpm wrangler secret list`: `PAYLOAD_SECRET`, `QPAY_*` (6), `BREVO_API_KEY`, `EMAIL_FROM` бүгд байгаа
- [ ] QPay **production** эрх: `QPAY_BASE_URL=https://merchant.qpay.mn`, production `QPAY_USERNAME`, `QPAY_PASSWORD`, `QPAY_INVOICE_CODE`

Домэйн:

- [ ] Домэйны DNS-ийг Cloudflare руу шилжүүлж, Workers & Pages → ubdrift-web → Settings → Domains & Routes дээр нэмнэ
- [ ] `wrangler.jsonc` → `vars.SITE_URL`-ыг шинэ домэйн болгоно
- [ ] `QPAY_CALLBACK_URL=https://<домэйн>/api/qpay/callback`
- [ ] Brevo дээр домэйноо баталгаажуулж `EMAIL_FROM`-оо солино
- [ ] Google Search Console-д домэйноо нэмж `/sitemap.xml`-ээ илгээнэ

Хамгаалалт:

- [ ] Cloudflare → Notifications → Billing → Usage Based Billing: хэрэглээ өсвөл имэйл авах мэдэгдэл
- [ ] D1 backup: Time Travel сүүлийн 30 хоногийг өөрөө хадгална. Нэмээд долоо хоног бүр татаж авна:
      `pnpm wrangler d1 export ubdrift-web --remote --output=backup-$(date +%F).sql`.
      Файлд захиалагчийн мэдээлэл байгаа тул git-д оруулахгүй, нууц газар хадгална.

Эцсийн шалгалт:

- [ ] Хямд туршилтын бараагаар бодит QPay төлбөр: "Төлөгдсөн" болсон, үлдэгдэл хасагдсан, хоёр имэйл очсон
- [ ] Admin → Тохиргоо: нэр, утас, хаяг, хүргэлтийн үнэ, мэдэгдлийн имэйл
- [ ] Хуучин Shopify-ийн 3–4 холбоос зөв машин руу очиж байна
- [ ] Shopify дэлгүүрээ дээрх бүгд ажилласны дараа хаана

## Бүтэц

```
src/
  app/
    (frontend)/   # дэлгүүрийн хуудсууд
    (payload)/    # Payload admin болон API (template-ийнх, гараар засахгүй)
    (print)/      # хүргэлтийн хуудас (A4)
    api/qpay/     # QPay callback, төлөв
    img/          # зургийг жижигсгэж өгөх route
  collections/    # Payload collections
  migrations/     # D1 migration-ууд (payload migrate:create)
  payload.config.ts
```
