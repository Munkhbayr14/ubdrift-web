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

Binding-ийн **нэрийг** (`D1`, `R2`) код ашигладаг тул солихгүй. Нөөцийн нэр (`database_name`, `bucket_name`) болон
`database_id`-г өөрийн Cloudflare бүртгэлийн утгаар солино. `cloudflare-env.d.ts` нь `pnpm generate:types:cloudflare`-аар үүсдэг.

Staging орчин хэрэгтэй бол `wrangler.jsonc` доторх `env.staging` жишээг нээгээд `CLOUDFLARE_ENV=staging pnpm run deploy`.

## Дэлгүүрийг admin-аас удирдах

| Сайт дээр                                                             | Admin цэс                           |
| --------------------------------------------------------------------- | ----------------------------------- |
| Нүүрний баннер (зураг/видео, гар утасны хувилбар, дараалал, хугацаа)  | Нүүр хуудас → Баннерууд             |
| Нүүрний хэсгүүдийн дараалал, гарчиг, нуух; давуу талууд; доод уриалга | Нүүр хуудас → Нүүр хуудасны хэсгүүд |
| Сэтгэгдэл ("Нүүр хуудсанд харуулах"-ыг чагтална)                      | Нүүр хуудас → Сэтгэгдлүүд           |
| Онцлох, шинэ машин                                                    | Дэлгүүр → Машинууд                  |
| Хямдрал                                                               | Дэлгүүр → Хямдралууд                |
| Утас, хаяг, лого, зарлал, хүргэлтийн үнэ                              | Систем → Тохиргоо                   |

Хоосон хэсэг сайтад өөрөө нуугдана. Нийтийн өгөгдлийг `storefront` tag-аар кэшилдэг бөгөөд admin-д хадгалах, устгах бүрт
шууд шинэчилнэ (`src/hooks/revalidateStorefront.ts`). Үнэ, хямдралын хугацааг request бүрт тооцно; сагс, checkout кэш ашиглахгүй.

## Media ба upload

- Workers дээр `sharp` ажилладаггүй тул Payload-д `sharp` тохируулаагүй; `media` collection-д `crop`, `focalPoint`, `imageSizes` ашиглахгүй.
- Бүх media R2 руу орно (`disableLocalStorage` plugin-оор автоматаар тохирно).
- `clientUploads: true`: admin-аас upload хийхэд файл сервер рүү нэг том request болж очихгүй. Браузер файлыг 5MB-ийн
  хэсгүүдэд хувааж `/api/storage-r2-multi-part-upload` endpoint-оор R2 multipart upload хийнэ. Иймээс том видео Workers-ийн
  request body хязгаарт (100MB) тээглэхгүй. Хэсэг бүр Worker-ээр дамжина (presigned URL биш), нэмэлт R2 API key, CORS хэрэггүй.
- Файл `/api/media/file/<filename>` замаар Payload-ээр дамжин уншигдана.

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

## Бүтэц

```
src/
  app/
    (frontend)/   # дэлгүүрийн хуудсууд
    (payload)/    # Payload admin болон API (template-ийнх, гараар засахгүй)
  collections/    # Payload collections
  migrations/     # D1 migration-ууд (payload migrate:create)
  payload.config.ts
```
