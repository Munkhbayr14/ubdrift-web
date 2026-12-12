import { headers } from 'next/headers'

/**
 * Хүсэлтийн origin ("https://example.mn"). OG зураг, canonical, JSON-LD-д абсолют URL хэрэгтэй.
 * Cloudflare дээр Host нь Worker-т чиглүүлсэн домэйн байна.
 */
export async function getSiteOrigin(): Promise<string> {
  const requestHeaders = await headers()
  const host =
    requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host') ?? 'localhost:3000'
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const protocol = requestHeaders.get('x-forwarded-proto') ?? (isLocal ? 'http' : 'https')
  return `${protocol}://${host}`
}
