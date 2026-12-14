import type { MetadataRoute } from 'next'

import { getSiteOrigin } from '@/lib/site-url'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getSiteOrigin()
  return {
    rules: {
      userAgent: '*',
      // Барааны зураг /api/media/file/-аас уншигддаг тул Google зураг, OG-д нээлттэй
      allow: ['/', '/api/media/file/'],
      disallow: ['/admin', '/api/', '/cart', '/checkout', '/order/', '/print/', '/preview'],
    },
    sitemap: `${origin}/sitemap.xml`,
  }
}
