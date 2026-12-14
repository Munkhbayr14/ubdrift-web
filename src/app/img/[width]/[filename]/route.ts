import config from '@payload-config'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { getPayload } from 'payload'

import { IMAGE_WIDTHS } from '@/lib/image-loader'
import { errorMessage, log } from '@/lib/log'

/*
 * Барааны зургийг дэлгэцэд тохирсон өргөнөөр (WebP). Эх зураг R2-т (media) байна.
 *  - Cloudflare Images (IMAGES binding) зөвхөн эхний удаа жижигсгэнэ; бэлэн хувилбарыг кэш bucket-д
 *    хадгална. Үнэгүй багц: сард 5,000 өөр хувилбар (хэтэрвэл төлбөр гарахгүй, зөвхөн алдаа буцаана).
 *  - Ямар ч алдаа гарсан эх зураг руу чиглүүлнэ: сайт зураггүй үлдэхгүй. `next dev`-д үргэлж ингэнэ.
 */

const CACHE_CONTROL = 'public, max-age=2592000'
const QUALITY = 78

type ImageRouteProps = { params: Promise<{ width: string; filename: string }> }

export async function GET(request: Request, { params }: ImageRouteProps) {
  const { width: widthParam, filename: rawFilename } = await params
  const width = IMAGE_WIDTHS.find((value) => String(value) === widthParam)
  if (!width) return new Response('Not found', { status: 404 })

  const filename = decodeFilename(rawFilename)
  if (!filename) return new Response('Not found', { status: 404 })
  const original = `/api/media/file/${encodeURIComponent(filename)}`

  try {
    const { R2, IMAGES, NEXT_INC_CACHE_R2_BUCKET: cache } = getCloudflareContext().env
    if (!IMAGES || !cache) throw new Error('IMAGES эсвэл кэш bucket-ийн binding алга')

    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      select: { _objectKey: true },
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: false,
    })
    if (!docs[0]) return new Response('Not found', { status: 404 })

    // Admin-аас upload хийсэн файл бүр R2-т өөрийн давтагдашгүй хавтастай (_objectKey)
    const objectKey = [docs[0]._objectKey, filename].filter(Boolean).join('/')
    const cacheKey = `img/${objectKey}/${width}.webp`
    const cached = await cache.get(cacheKey)
    if (cached) return imageResponse(cached.body, cached.size)

    const source = await R2.get(objectKey)
    if (!source) return new Response('Not found', { status: 404 })

    const result = await IMAGES.input(source.body)
      .transform({ width, fit: 'scale-down' })
      .output({ format: 'image/webp', quality: QUALITY })
    const bytes = await new Response(result.image()).arrayBuffer()
    await cache.put(cacheKey, bytes)
    return imageResponse(bytes, bytes.byteLength)
  } catch (error) {
    log('warn', 'image.resize', 'эх зургийг өглөө', { width, error: errorMessage(error) })
    return new Response(null, {
      status: 302,
      headers: { Location: original, 'Cache-Control': 'no-store' },
    })
  }
}

/** Эвдэрсэн %-кодчилолтой хаяг (ихэвчлэн бот) 500 биш 404 авна */
function decodeFilename(value: string): string | null {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}

function imageResponse(body: BodyInit, size: number): Response {
  return new Response(body, {
    headers: {
      'Content-Type': 'image/webp',
      'Content-Length': String(size),
      'Cache-Control': CACHE_CONTROL,
    },
  })
}
