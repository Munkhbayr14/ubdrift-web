import type { Payload } from 'payload'

import type { SiteSetting } from '@/payload-types'

import { getActiveDiscounts } from '../pricing'
import { buildQuote, type CartQuote, type QuoteRequestItem } from './quote'

/**
 * Сагсны quote-ыг DB-ээс тооцно (server). /api/cart/quote болон createOrder хоёулаа үүнийг ашиглана.
 * Зөвхөн НИЙТЛЭГДСЭН бараа, одоо идэвхтэй хямдрал, SiteSettings.
 */
export async function loadCartQuote(
  payload: Payload,
  items: readonly QuoteRequestItem[],
): Promise<{ quote: CartQuote; settings: SiteSetting }> {
  const ids = items.map((item) => item.productId)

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
    items,
    products,
    discounts,
    settings.delivery?.freeShippingThreshold ?? null,
  )
  return { quote, settings }
}
