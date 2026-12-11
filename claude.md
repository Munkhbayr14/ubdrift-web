RC Drift Shop — төслийн заавар (Claude-д)
Төсөл

Монголд RC drift машин (тоглоом) зардаг онлайн дэлгүүр. Өмнө нь Shopify дээр байсан, одоо өөрсдийн систем рүү шилжүүлж байна. Нэг хөгжүүлэгч хийж байгаа бөгөөд фаз бүрийн кодыг гараар review хийнэ. Тиймээс жижиг, ойлгомжтой, review хийхэд амар өөрчлөлт хий.

Гол шаардлагууд:

Нүүр хуудас: баннер (зураг эсвэл видео), онцлох машинууд, шинэ машинууд, хямдрал, ангилал, сэтгэгдэл
Бүх агуулгыг admin-аас удирдана (бараа, баннер, хямдрал, сэтгэгдэл, тохиргоо)
Машины дэлгэрэнгүй хуудас, ойлгомжтой сагс
QPay-ээр төлбөр авна
Дизайн гоё, орчин үеийн, гар утсанд эхэлж тааруулсан (mobile-first)
Stack (өөрчлөхгүй)
Давхарга	Технологи
Framework	Next.js (App Router), TypeScript strict, Tailwind CSS
CMS / Admin	Payload CMS 3 (/admin)
Hosting	Cloudflare Workers (Paid) + OpenNext
DB	Cloudflare D1 (SQLite)
Media	Cloudflare R2
Төлбөр	QPay Merchant V2
Package manager	pnpm

Эхлэл: Payload-ийн with-cloudflare-d1 template. Шинэ dependency нэмэхээс өмнө заавал асуу (нэр, яагаад, хэмжээ, Workers дээр ажиллах эсэх).

Ажиллах дүрэм (хамгийн чухал)
Зөвхөн миний хэлсэн фазыг хий. Дараагийн фаз руу өөрөө бүү ор. "Байвал сайн" гэсэн нэмэлт зүйл бүү хий; санал болгож болно.
Эхлээд төлөвлөгөө: үүсгэх/өөрчлөх файлуудын жагсаалт, гол шийдвэрүүд. Тодорхойгүй зүйл байвал код бичихээс өмнө асуу.
Хийсний дараа шалга: pnpm typecheck, pnpm lint, pnpm build бүгд амжилттай байх ёстой (script байхгүй бол нэм).
Commit бүү хий. Би git diff-ээр review хийгээд өөрөө commit хийнэ.
Төгсгөлд тайлан бич:
Юу хийсэн (3–6 мөр)
Өөрчлөгдсөн файлууд
Гараар хэрхэн шалгах алхмууд
Мэдэгдэж буй дутуу зүйл, эрсдэл
Review хийхдээ анхаарах 3–5 цэг
Фаз хэт том санагдвал хоёр хуваахыг санал болго.
Ашиглагдахгүй код, хоосон TODO бүү орхи. Mock/seed өгөгдлийг тодорхой тэмдэглэ.
Хэл, формат
Сайтын бүх текст монгол (кирилл). Код, хувьсагч, файлын нэр англи.
Мөнгө: MNT, бүхэл тоо-гоор хадгална. Харуулахдаа 1,250,000₮.
Огноо: 2026.12.11, цаг Asia/Ulaanbaatar.
Утас: 8 оронтой монгол дугаар.
Хавтасны бүтэц
src/
  app/
    (frontend)/        # дэлгүүрийн хуудсууд
    (payload)/         # template-ийн admin, API (бүү эвд)
    api/qpay/          # QPay callback
  collections/         # Payload collections
  globals/             # Payload globals (SiteSettings)
  components/
    ui/                # Button, Badge, Price, Input, Sheet...
    shop/              # ProductCard, CartDrawer, Gallery...
    home/              # Hero, sections
  lib/
    pricing.ts         # хямдрал, нийт дүнгийн тооцоо (ганц эх сурвалж)
    cart/              # сагсны state
    qpay/              # QPay client (зөвхөн server)
    format.ts          # мөнгө, огноо
Техникийн дүрэм

Cloudflare Workers / Payload:

Node-д л ажилладаг сан ашиглахгүй (sharp, fs, pino-pretty гэх мэт). Payload-д sharp тохируулахгүй, imageSizes/crop ашиглахгүй.
Media бүгд R2 руу. Том файл (видео) браузераас шууд R2 руу upload хийгдэх ёстой.
Нууц мэдээлэл зөвхөн wrangler secret-ээр. .env.example-д нэрийг нь л бич.
D1 migration-ийг Payload-ийн migration-оор үүсгэнэ, deploy-оос өмнө remote дээр ажиллуулна.

Үнэ, төлбөр:

Клиентээс ирсэн үнэд хэзээ ч бүү итгэ. Checkout болон сагсны quote дээр серверт барааны үнэ, хямдрал, хүргэлтийг дахин тооцно.
Хямдралын тооцоо зөвхөн lib/pricing.ts-д байна (нэг эх сурвалж).
QPay-ийн credentials зөвхөн server талд. Callback ирэхэд заавал payment/check-ээр баталгаажуулж, idempotent байдлаар захиалгыг "төлөгдсөн" болгоно.

Гүйцэтгэл:

Нүүр, каталог, барааны хуудсыг кэшилнэ. Admin-д өөрчлөлт хийхэд Payload afterChange hook-оор холбогдох хуудсыг revalidate хийнэ.
Зураг lazy-load, зөв width/height, LCP зургийг priority.
Дизайн

Дизайны систем, компонентуудын стандарт, сагс ба дэлгэрэнгүй хуудасны UX, QPay-ийн урсгал, review checklist-ийг rc-drift-shop-dev skill-д дэлгэрэнгүй бичсэн. Skill байхгүй бол товчоор:

Бараан (dark) суурь, нэг тод accent өнгө (electric lime #C6FF3D), хямдралын тэмдэгт улбар улаан #FF4D2E
Гарчиг: Unbounded, бие текст: Manrope (хоёулаа кирилл дэмждэг), next/font-оор
Том, цэвэр барааны зураг, их сул зай, зөөлөн хөдөлгөөн (150–250ms), prefers-reduced-motion-ыг хүндэтгэнэ
Ерөнхий "AI template" харагдах байдлаас зайлсхий: нил ягаан градиент, emoji, хэт олон өнгө, хэт их glassmorphism