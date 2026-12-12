import config from '@payload-config'
import { getPayload } from 'payload'

import { buildQuote, parseQuoteRequest } from '@/lib/cart/quote'
import { getActiveDiscounts } from '@/lib/pricing'

/**
 * POST /api/cart/quote — сагсны үнийн санал.
 * Body: { items: [{ productId, qty, seenPrice? }] }. Үнэ, үлдэгдэл, хямдралыг серверт дахин тооцно.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'JSON body буруу байна' }, { status: 400 })
  }

  const parsed = parseQuoteRequest(body)
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const payload = await getPayload({ config })
  const ids = parsed.items.map((item) => item.productId)

  const [products, discounts, settings] = await Promise.all([
    ids.length > 0
      ? payload
          .find({
            collection: 'products',
            where: { and: [{ id: { in: ids } }, { status: { equals: 'published' } }] },
            depth: 1,
            pagination: false,
            select: {
              title: true,
              slug: true,
              scale: true,
              price: true,
              stock: true,
              category: true,
              images: true,
            },
          })
          .then((result) => result.docs)
      : [],
    getActiveDiscounts(payload),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
  ])

  const quote = buildQuote(
    parsed.items,
    products,
    discounts,
    settings.delivery?.freeShippingThreshold ?? null,
  )
  return Response.json(quote, { headers: { 'Cache-Control': 'no-store' } })
}
