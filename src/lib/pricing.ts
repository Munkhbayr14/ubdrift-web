import type { Payload } from 'payload'

import { activeNowWhere } from '@/fields/activeWindow'
import type { Discount, Product } from '@/payload-types'

import { formatMoney } from './format'

/*
 * Хямдралын тооцооны ганц эх сурвалж. Сагс, checkout, барааны карт бүгд үүнийг ашиглана.
 * Дүрэм: тохирох хямдралуудаас хамгийн их хасалттай НЭГ нь (нийлүүлэхгүй),
 * бүхэл ₮ болгож тойруулна, эцсийн үнэ 0-ээс доош орохгүй.
 */

export type PricingDiscount = Pick<
  Discount,
  'id' | 'name' | 'type' | 'value' | 'appliesTo' | 'categories' | 'products' | 'showBadge'
>

export type PricingProduct = Pick<Product, 'id' | 'price' | 'category'>

export type ResolvedPrice = {
  /** Үндсэн үнэ */
  price: number
  /** Хямдралын дараах үнэ */
  finalPrice: number
  /** Хасагдсан дүн (0 бол хямдралгүй) */
  discountAmount: number
  /** Badge-ийн текст ("-15%", "-50,000₮"). Хямдралгүй эсвэл showBadge унтраалттай бол null. */
  discountLabel: string | null
}

type Relation = number | { id: number }

function relationId(value: Relation): number {
  return typeof value === 'number' ? value : value.id
}

function relationIds(values: Relation[] | null | undefined): number[] {
  return (values ?? []).map(relationId)
}

/** `now` мөчид идэвхтэй хямдралууд (isActive, startsAt ≤ now ≤ endsAt). */
export async function getActiveDiscounts(
  payload: Payload,
  now: Date = new Date(),
): Promise<Discount[]> {
  const { docs } = await payload.find({
    collection: 'discounts',
    where: activeNowWhere(now),
    sort: 'id',
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  return docs
}

function appliesTo(discount: PricingDiscount, product: PricingProduct): boolean {
  switch (discount.appliesTo) {
    case 'all':
      return true
    case 'categories':
      return relationIds(discount.categories).includes(relationId(product.category))
    case 'products':
      return relationIds(discount.products).includes(product.id)
    default:
      return false
  }
}

/** Нэг ширхэгт хасагдах дүн: бүхэл ₮, 0…price хооронд. */
function discountAmountFor(discount: PricingDiscount, price: number): number {
  const raw =
    discount.type === 'percent' ? Math.round((price * discount.value) / 100) : discount.value
  return Math.min(price, Math.max(0, Math.round(raw)))
}

function labelFor(discount: PricingDiscount, amount: number): string | null {
  if (discount.showBadge === false) return null
  return discount.type === 'percent' ? `-${discount.value}%` : `-${formatMoney(amount)}`
}

export function resolveProductPrice(
  product: PricingProduct,
  discounts: readonly PricingDiscount[],
): ResolvedPrice {
  const price = product.price
  let best: { discount: PricingDiscount; amount: number } | null = null

  for (const discount of discounts) {
    if (!appliesTo(discount, product)) continue
    const amount = discountAmountFor(discount, price)
    // Тэнцүү бол эхнийх нь (getActiveDiscounts id-аар эрэмбэлдэг) үлдэнэ
    if (amount > 0 && (!best || amount > best.amount)) best = { discount, amount }
  }

  if (!best) {
    return { price, finalPrice: price, discountAmount: 0, discountLabel: null }
  }

  return {
    price,
    finalPrice: price - best.amount,
    discountAmount: best.amount,
    discountLabel: labelFor(best.discount, best.amount),
  }
}
