import type { Media, Product } from '@/payload-types'

import { formatMoney } from '../format'
import { resolveProductPrice, type PricingDiscount } from '../pricing'
import { visibleScale } from '../scale'
import { MAX_CART_LINES, MAX_LINE_QTY } from './state'

/*
 * Сагсны үнийн санал (quote): серверт DB-ийн бараа, үлдэгдэл, lib/pricing.ts-ээр тооцно.
 * Клиентээс зөвхөн productId, qty (+ өмнө харсан үнэ — зөвхөн анхааруулгад) ирнэ.
 */

export type QuoteRequestItem = {
  productId: number
  qty: number
  /** Клиентийн өмнөх quote-оос харсан нэгжийн үнэ. Тооцоонд ОРОЛЦОХГҮЙ, зөвхөн "үнэ өөрчлөгдсөн" анхааруулгад. */
  seenPrice?: number
}

export type QuoteProduct = Pick<
  Product,
  'id' | 'title' | 'slug' | 'scale' | 'price' | 'stock' | 'category' | 'images'
>

export type QuoteLine = {
  productId: number
  /** Худалдан авах боломжтой эсэх (нийтлэгдсэн, үлдэгдэлтэй) */
  available: boolean
  /** Тооцоонд орсон тоо = min(хүссэн, үлдэгдэл) */
  qty: number
  stock: number
  title: string | null
  slug: string | null
  scale: string | null
  image: { url: string; alt: string; width: number; height: number } | null
  unitPrice: number
  unitFinalPrice: number
  discountLabel: string | null
  /** unitFinalPrice × qty */
  lineTotal: number
  /** Нэгжийн хямдрал × qty */
  lineDiscount: number
}

export type QuoteWarning = {
  productId: number
  kind: 'unavailable' | 'insufficient_stock' | 'price_changed'
  message: string
}

export type CartQuote = {
  lines: QuoteLine[]
  /** Хямдралын дараах барааны нийт дүн (хүргэлтгүй) */
  subtotal: number
  /** Нийт хэмнэлт */
  discountTotal: number
  itemCount: number
  /** SiteSettings: энэ дүнгээс дээш хүргэлт үнэгүй. Тохируулаагүй бол null. */
  freeShippingThreshold: number | null
  warnings: QuoteWarning[]
}

type ParseResult = { ok: true; items: QuoteRequestItem[] } | { ok: false; error: string }

function isPositiveInt(value: unknown, max = Number.MAX_SAFE_INTEGER): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= max
}

/** POST body-г шалгана. Давхардсан productId-ийн тоог нэгтгэнэ. */
export function parseQuoteRequest(body: unknown): ParseResult {
  const items = (body as { items?: unknown } | null)?.items
  if (!Array.isArray(items)) return { ok: false, error: 'items массив байх ёстой' }
  if (items.length > MAX_CART_LINES) return { ok: false, error: 'Сагсанд хэт олон бараа байна' }

  const merged = new Map<number, QuoteRequestItem>()
  for (const entry of items) {
    const { productId, qty, seenPrice } = (entry ?? {}) as Record<string, unknown>
    if (!isPositiveInt(productId) || !isPositiveInt(qty, MAX_LINE_QTY)) {
      return { ok: false, error: 'productId, qty эерэг бүхэл тоо байх ёстой' }
    }
    const validSeen = Number.isInteger(seenPrice) && (seenPrice as number) >= 0
    const previous = merged.get(productId)
    merged.set(productId, {
      productId,
      qty: Math.min(MAX_LINE_QTY, (previous?.qty ?? 0) + qty),
      ...(validSeen ? { seenPrice: seenPrice as number } : {}),
    })
  }
  return { ok: true, items: [...merged.values()] }
}

function firstImage(product: QuoteProduct): QuoteLine['image'] {
  const media = product.images?.[0]
  if (!media || typeof media !== 'object' || !(media as Media).url) return null
  return {
    url: media.url!,
    alt: media.alt,
    width: media.width ?? 1200,
    height: media.height ?? 900,
  }
}

function unavailableLine(productId: number, product?: QuoteProduct): QuoteLine {
  return {
    productId,
    available: false,
    qty: 0,
    stock: 0,
    title: product?.title ?? null,
    slug: product?.slug ?? null,
    scale: product ? visibleScale(product.scale) : null,
    image: product ? firstImage(product) : null,
    unitPrice: 0,
    unitFinalPrice: 0,
    discountLabel: null,
    lineTotal: 0,
    lineDiscount: 0,
  }
}

/**
 * @param products Зөвхөн НИЙТЛЭГДСЭН бараа (олдоогүй = идэвхгүй болсон)
 * @param discounts Одоо идэвхтэй хямдралууд (getActiveDiscounts)
 */
export function buildQuote(
  items: readonly QuoteRequestItem[],
  products: readonly QuoteProduct[],
  discounts: readonly PricingDiscount[],
  freeShippingThreshold: number | null,
): CartQuote {
  const lines: QuoteLine[] = []
  const warnings: QuoteWarning[] = []

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId)

    if (!product) {
      lines.push(unavailableLine(item.productId))
      warnings.push({
        productId: item.productId,
        kind: 'unavailable',
        message: 'Сагсан дахь нэг бараа худалдаалагдахаа больсон тул тооцоонд ороогүй.',
      })
      continue
    }

    if (product.stock <= 0) {
      lines.push(unavailableLine(item.productId, product))
      warnings.push({
        productId: item.productId,
        kind: 'unavailable',
        message: `“${product.title}” дууссан тул тооцоонд ороогүй.`,
      })
      continue
    }

    const qty = Math.min(item.qty, product.stock, MAX_LINE_QTY)
    if (qty < item.qty) {
      warnings.push({
        productId: item.productId,
        kind: 'insufficient_stock',
        message: `“${product.title}” ${product.stock} ширхэг л үлдсэн тул тоог ${qty} болголоо.`,
      })
    }

    const pricing = resolveProductPrice(product, discounts)
    if (item.seenPrice !== undefined && item.seenPrice !== pricing.finalPrice) {
      warnings.push({
        productId: item.productId,
        kind: 'price_changed',
        message: `“${product.title}” үнэ ${formatMoney(item.seenPrice)} → ${formatMoney(pricing.finalPrice)} болж өөрчлөгдлөө.`,
      })
    }

    lines.push({
      productId: item.productId,
      available: true,
      qty,
      stock: product.stock,
      title: product.title,
      slug: product.slug ?? null,
      scale: visibleScale(product.scale),
      image: firstImage(product),
      unitPrice: pricing.price,
      unitFinalPrice: pricing.finalPrice,
      discountLabel: pricing.discountLabel,
      lineTotal: pricing.finalPrice * qty,
      lineDiscount: pricing.discountAmount * qty,
    })
  }

  const available = lines.filter((line) => line.available)
  return {
    lines,
    subtotal: available.reduce((sum, line) => sum + line.lineTotal, 0),
    discountTotal: available.reduce((sum, line) => sum + line.lineDiscount, 0),
    itemCount: available.reduce((sum, line) => sum + line.qty, 0),
    freeShippingThreshold,
    warnings,
  }
}
