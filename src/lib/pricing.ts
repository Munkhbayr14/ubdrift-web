import type { Payload } from 'payload'

import { activeNowWhere } from '@/fields/activeWindow'
import type { Discount, Product, SiteSetting } from '@/payload-types'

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

export type PricingProduct = Pick<Product, 'id' | 'price'> & {
  /** Ангиллыг admin устгасан бол DB-д null болдог */
  category: Product['category'] | null
}

export type ResolvedPrice = {
  /** Үндсэн үнэ */
  price: number
  /** Хямдралын дараах үнэ */
  finalPrice: number
  /** Хасагдсан дүн (0 бол хямдралгүй) */
  discountAmount: number
  /** Badge-ийн текст ("-15%", "-50,000₮"). Хямдралгүй эсвэл showBadge унтраалттай бол null. */
  discountLabel: string | null
  /** Үйлчилсэн хямдралын ID */
  discountId: number | null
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
      return (
        product.category !== null &&
        relationIds(discount.categories).includes(relationId(product.category))
      )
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
    return { price, finalPrice: price, discountAmount: 0, discountLabel: null, discountId: null }
  }

  return {
    price,
    finalPrice: price - best.amount,
    discountAmount: best.amount,
    discountLabel: labelFor(best.discount, best.amount),
    discountId: best.discount.id,
  }
}

/* ------------------------------------------------------------------ */
/* Хүргэлт ба захиалгын нийт дүн                                       */
/* ------------------------------------------------------------------ */

export const DELIVERY_METHODS = [
  { label: 'Улаанбаатар хүргэлт', value: 'ub_delivery' },
  { label: 'Орон нутаг', value: 'countryside' },
  { label: 'Очиж авах', value: 'pickup' },
] as const

export type DeliveryMethod = (typeof DELIVERY_METHODS)[number]['value']

export type DeliverySettings = SiteSetting['delivery'] | null | undefined

export type DeliveryFee = {
  fee: number
  /** Үнэгүй хүргэлтийн босгыг давсан тул 0 болсон эсэх */
  waived: boolean
}

/** Босго тооцохоос өмнөх үндсэн төлбөр. null = энэ хаяг руу хүргэхгүй / тодорхойгүй. */
function baseDeliveryFee(
  settings: DeliverySettings,
  method: DeliveryMethod,
  district: string | null | undefined,
): number | null {
  switch (method) {
    case 'pickup':
      return 0
    case 'countryside':
      return settings?.countrysideFee ?? 0
    case 'ub_delivery': {
      if (!district) return null
      if (settings?.mode !== 'per_district') return settings?.flatFee ?? 0
      const row = settings.districtFees?.find((entry) => entry.district === district)
      return row ? row.fee : null
    }
  }
}

/**
 * Хүргэлтийн төлбөр (SiteSettings → Хүргэлт).
 * Барааны дүн (хямдралын дараа) босгоос их буюу тэнцүү бол хүргэлт үнэгүй (очиж авахаас бусад).
 * @returns null — УБ хүргэлтэд дүүрэг сонгоогүй, эсвэл тухайн дүүрэгт хүргэлт хийхгүй
 */
export function resolveDeliveryFee(
  settings: DeliverySettings,
  method: DeliveryMethod,
  district: string | null | undefined,
  subtotal: number,
): DeliveryFee | null {
  const base = baseDeliveryFee(settings, method, district)
  if (base === null) return null
  const threshold = settings?.freeShippingThreshold
  if (base > 0 && threshold && subtotal >= threshold) return { fee: 0, waived: true }
  return { fee: Math.max(0, Math.round(base)), waived: false }
}

/** Захиалгын нийт төлөх дүн = барааны дүн (хямдралын дараа) + хүргэлт */
export function calculateOrderTotal(subtotal: number, deliveryFee: number): number {
  return subtotal + deliveryFee
}
