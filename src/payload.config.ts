import fs from 'fs'
import path from 'path'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig, type PayloadLogger } from 'payload'
import { fileURLToPath } from 'url'
import { CloudflareContext, getCloudflareContext } from '@opennextjs/cloudflare'
import { GetPlatformProxyOptions } from 'wrangler'
import { r2Storage } from '@payloadcms/storage-r2'

import { Banners } from './collections/Banners'
import { Categories } from './collections/Categories'
import { Discounts } from './collections/Discounts'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Products } from './collections/Products'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { HomePage } from './globals/HomePage'
import { SiteSettings } from './globals/SiteSettings'
import { adminTranslations } from './lib/admin-translations'
import { errorMessage } from './lib/log'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const realpath = (value: string) => {
  try {
    return fs.existsSync(value) ? fs.realpathSync(value) : undefined
  } catch {
    return undefined
  }
}

const isCLI = process.argv.some((value) => {
  const resolved = realpath(value)
  if (!resolved) return false
  return (
    resolved.endsWith(path.join('payload', 'bin.js')) ||
    resolved.endsWith(path.join('next', 'dist', 'bin', 'next'))
  )
})
const isProduction = process.env.NODE_ENV === 'production'
// `next build` нь DB-ийн өгөгдөл хэрэглэхгүй (admin, API dynamic) тул build үед
// жинхэнэ Cloudflare D1/R2 руу бус локал эмуляц руу холбогдоно.
// `payload migrate` (deploy:database) production горимд remote хэвээр.
const isNextBuild =
  process.env.NEXT_PHASE === 'phase-production-build' || process.env.npm_lifecycle_event === 'build'

// JSON.stringify Error-ийг "{}" болгодог тул шалтгааныг нь log-д үлдээнэ
const serializeError = (_key: string, value: unknown) =>
  value instanceof Error ? { name: value.name, message: errorMessage(value) } : value

const createLog =
  (level: string, fn: typeof console.log) => (objOrMsg: object | string, msg?: string) => {
    if (typeof objOrMsg === 'string') {
      fn(JSON.stringify({ level, msg: objOrMsg }))
    } else {
      fn(
        JSON.stringify(
          { level, ...objOrMsg, msg: msg ?? (objOrMsg as { msg?: string }).msg },
          serializeError,
        ),
      )
    }
  }

const cloudflareLogger = {
  level: process.env.PAYLOAD_LOG_LEVEL || 'info',
  trace: createLog('trace', console.debug),
  debug: createLog('debug', console.debug),
  info: createLog('info', console.log),
  warn: createLog('warn', console.warn),
  error: createLog('error', console.error),
  fatal: createLog('fatal', console.error),
  silent: () => {},
} as unknown as PayloadLogger // pino Logger-ийн бүх method шаардлагагүй, Payload зөвхөн эдгээрийг дууддаг

const cloudflare =
  isCLI || isNextBuild || !isProduction
    ? await getCloudflareContextFromWrangler()
    : await getCloudflareContext({ async: true })

export default buildConfig({
  admin: {
    user: Users.slug,
    dateFormat: 'yyyy.MM.dd HH:mm',
    meta: { titleSuffix: ' — UB Drift' },
    theme: 'light',
    components: {
      Nav: '@/components/admin/AdminNav#AdminNav',
      graphics: {
        Logo: '@/components/admin/Brand#LoginLogo',
        Icon: '@/components/admin/Brand#HomeCrumb',
      },
      providers: [
        '@/components/admin/AdminTheme#AdminTheme',
        '@/components/admin/MediaShrinkProvider#MediaShrinkProvider',
      ],
      views: { dashboard: { Component: '@/components/admin/Dashboard#Dashboard' } },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  // Cloudflare Workers PBKDF2-ийг дээд тал нь 100,000 давталттай зөвшөөрнө. Payload-ийн анхдагч
  // 600,000 нь production дээр хэрэглэгч үүсгэх, нэвтрэхэд 500 алдаа өгдөг (локал дээр илрэхгүй).
  auth: { passwordHashIterations: 100000 },
  // Сайт, admin хоёул ашигладаггүй: нийтэд нээлттэй илүү хаалга үлдээхгүй
  graphQL: { disable: true },
  collections: [Orders, Products, Categories, Discounts, Banners, Testimonials, Media, Users],
  globals: [HomePage, SiteSettings],
  // `pnpm seed`: local DB-д жишээ өгөгдөл (src/seed). Script нь зөвхөн CLI-аас import хийгдэнэ.
  bin: [{ key: 'seed', scriptPath: path.resolve(dirname, 'seed/index.ts') }],
  editor: lexicalEditor({ admin: { placeholder: 'Энд бичнэ үү' } }),
  i18n: { translations: { en: adminTranslations } },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteD1Adapter({
    binding: cloudflare.env.D1,
  }),
  logger: isProduction ? cloudflareLogger : undefined,
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: { media: true },
      // Admin-ийн upload-ыг браузер 5MB-ийн хэсгүүдэд хувааж R2 multipart upload хийнэ.
      // Ингэснээр Workers-ийн request body хязгаарт (100MB) том видео торохгүй.
      clientUploads: true,
    }),
  ],
})

// Adapted from https://github.com/opennextjs/opennextjs-cloudflare/blob/d00b3a13e42e65aad76fba41774815726422cc39/packages/cloudflare/src/api/cloudflare-context.ts#L328C36-L328C46
function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  return import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(
    ({ getPlatformProxy }) =>
      getPlatformProxy({
        environment: process.env.CLOUDFLARE_ENV,
        remoteBindings: isProduction && !isNextBuild,
        // Build-ийн олон worker нэг локал SQLite-ийг түгжихээс сэргийлж санах ойд ажиллуулна.
        persist: !isNextBuild,
      } satisfies GetPlatformProxyOptions),
  )
}
