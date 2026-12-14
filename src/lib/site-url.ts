import { headers } from 'next/headers'

/**
 * Сайтын origin ("https://ubdrift.mn"). OG зураг, canonical, sitemap, имэйлийн холбоосод хэрэгтэй.
 * Production: wrangler.jsonc → vars.SITE_URL. Ингэснээр workers.dev болон өөрийн домэйн хоёр зэрэг
 * ажиллаж байсан ч Google нэг л хаягийг үндсэн гэж үзнэ. Локалд хоосон тул хүсэлтийн host-ыг авна.
 */
export async function getSiteOrigin(): Promise<string> {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL).origin

  const host = (await headers()).get('host') ?? 'localhost:3000'
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  return `${isLocal ? 'http' : 'https'}://${host}`
}
