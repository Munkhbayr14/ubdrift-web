import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

/** Хуучин Shopify дэлгүүрийн URL-ууд. Slug нь Shopify handle-тай ижил байх ёстой (README). */
const SHOPIFY_REDIRECTS = [
  { source: '/products/:handle', destination: '/cars/:handle' },
  { source: '/collections/:collection/products/:handle', destination: '/cars/:handle' },
  { source: '/collections/all', destination: '/cars' },
  { source: '/collections/:handle', destination: '/cars?category=:handle' },
  { source: '/collections', destination: '/categories' },
  { source: '/pages/contact', destination: '/contact' },
]

const nextConfig: NextConfig = {
  redirects: async () => SHOPIFY_REDIRECTS.map((rule) => ({ ...rule, statusCode: 301 })),
  images: {
    // Зургийг app/img/[width]/[filename] жижигсгэнэ. Өргөнүүд нь lib/image-loader.ts-тэй ижил.
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    imageSizes: [320, 480],
    deviceSizes: [640, 800, 1080, 1440, 1920],
  },
  // Packages with Cloudflare Workers (workerd) specific code
  // Read more: https://opennext.js.org/cloudflare/howtos/workerd
  serverExternalPackages: ['jose', 'pg-cloudflare'],

  // Your Next.js config here
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
}

const payloadConfig = withPayload(nextConfig, { devBundleServerPackages: false })

export default {
  ...payloadConfig,
  // Payload бүх хуудсанд Critical-CH header нэмдэг тул Chrome эхний зочилтод хуудсыг хоёр удаа
  // ачаалдаг (LCP +0.6с). Энэ нь зөвхөн admin-ы light/dark горимд хэрэгтэй.
  headers: async () =>
    ((await payloadConfig.headers?.()) ?? []).map((rule) =>
      rule.source === '/:path*' ? { ...rule, source: '/admin/:path*' } : rule,
    ),
} satisfies NextConfig
