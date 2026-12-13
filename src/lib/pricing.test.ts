import type { Payload } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { activeNowWhere } from '@/fields/activeWindow'

import {
  calculateOrderTotal,
  getActiveDiscounts,
  resolveDeliveryFee,
  resolveProductPrice,
  type DeliverySettings,
  type PricingDiscount,
  type PricingProduct,
} from './pricing'

const product = (overrides: Partial<PricingProduct> = {}): PricingProduct => ({
  id: 1,
  price: 1_250_000,
  category: 10,
  ...overrides,
})

let nextId = 100
const discount = (overrides: Partial<PricingDiscount> = {}): PricingDiscount => ({
  id: nextId++,
  name: 'Тест хямдрал',
  type: 'percent',
  value: 15,
  appliesTo: 'all',
  categories: null,
  products: null,
  showBadge: true,
  ...overrides,
})

describe('resolveProductPrice', () => {
  it('хямдралгүй бол үнэ өөрчлөгдөхгүй', () => {
    expect(resolveProductPrice(product(), [])).toEqual({
      price: 1_250_000,
      finalPrice: 1_250_000,
      discountAmount: 0,
      discountLabel: null,
      discountId: null,
    })
  })

  it('хувийн хямдрал', () => {
    expect(resolveProductPrice(product(), [discount({ id: 7, value: 15 })])).toEqual({
      price: 1_250_000,
      finalPrice: 1_062_500,
      discountAmount: 187_500,
      discountLabel: '-15%',
      discountId: 7,
    })
  })

  it('тогтмол дүнгийн хямдрал', () => {
    const result = resolveProductPrice(product(), [discount({ type: 'fixed', value: 50_000 })])
    expect(result.finalPrice).toBe(1_200_000)
    expect(result.discountAmount).toBe(50_000)
    expect(result.discountLabel).toBe('-50,000₮')
  })

  it('бүхэл ₮ болгож тойруулна', () => {
    // 99,999 × 15% = 14,999.85 → 15,000
    const up = resolveProductPrice(product({ price: 99_999 }), [discount({ value: 15 })])
    expect(up.discountAmount).toBe(15_000)
    expect(up.finalPrice).toBe(84_999)
    // 10,001 × 7% = 700.07 → 700
    const down = resolveProductPrice(product({ price: 10_001 }), [discount({ value: 7 })])
    expect(down.discountAmount).toBe(700)
    expect(Number.isInteger(down.finalPrice)).toBe(true)
  })

  it('эцсийн үнэ 0-ээс доош орохгүй', () => {
    const result = resolveProductPrice(product({ price: 30_000 }), [
      discount({ type: 'fixed', value: 50_000 }),
    ])
    expect(result.finalPrice).toBe(0)
    expect(result.discountAmount).toBe(30_000)
  })

  it('100% хямдрал 0 болгоно', () => {
    expect(resolveProductPrice(product(), [discount({ value: 100 })]).finalPrice).toBe(0)
  })

  it('хамгийн их хасалттай НЭГ хямдрал, нийлүүлэхгүй', () => {
    const result = resolveProductPrice(product({ price: 300_000 }), [
      discount({ value: 10 }), // 30,000
      discount({ type: 'fixed', value: 50_000 }), // 50,000 ← хамгийн их
      discount({ value: 5 }), // 15,000
    ])
    expect(result.discountAmount).toBe(50_000)
    expect(result.finalPrice).toBe(250_000)
    expect(result.discountLabel).toBe('-50,000₮')
  })

  it('тэнцүү хасалттай бол эхнийх нь', () => {
    const result = resolveProductPrice(product({ price: 100_000 }), [
      discount({ value: 10, name: 'Эхнийх' }),
      discount({ type: 'fixed', value: 10_000, name: 'Хоёр дахь' }),
    ])
    expect(result.discountLabel).toBe('-10%')
  })

  it('ангиллын хямдрал: зөвхөн тухайн ангилалд', () => {
    const categorySale = discount({ appliesTo: 'categories', categories: [10, 11] })
    expect(resolveProductPrice(product({ category: 10 }), [categorySale]).discountAmount).toBe(
      187_500,
    )
    expect(resolveProductPrice(product({ category: 99 }), [categorySale]).discountAmount).toBe(0)
    // Admin ангиллыг устгасан бараа (DB-д null) бусад хуудсыг унагахгүй
    expect(resolveProductPrice(product({ category: null }), [categorySale]).discountAmount).toBe(0)
  })

  it('relationship нь объект (depth > 0) байсан ч ажиллана', () => {
    const categorySale = discount({
      appliesTo: 'categories',
      categories: [{ id: 10 } as never],
    })
    const result = resolveProductPrice(product({ category: { id: 10 } as never }), [categorySale])
    expect(result.discountAmount).toBe(187_500)
  })

  it('барааны хямдрал: зөвхөн сонгосон бараанд', () => {
    const productSale = discount({ appliesTo: 'products', products: [1] })
    expect(resolveProductPrice(product({ id: 1 }), [productSale]).discountAmount).toBe(187_500)
    expect(resolveProductPrice(product({ id: 2 }), [productSale]).discountAmount).toBe(0)
  })

  it('хамрах хүрээ хоосон бол хэрэглэгдэхгүй', () => {
    const empty = discount({ appliesTo: 'categories', categories: [] })
    expect(resolveProductPrice(product(), [empty]).discountAmount).toBe(0)
  })

  it('showBadge унтраалттай бол хямдарна, гэхдээ label null', () => {
    const result = resolveProductPrice(product(), [discount({ showBadge: false })])
    expect(result.finalPrice).toBe(1_062_500)
    expect(result.discountLabel).toBeNull()
  })
})

describe('getActiveDiscounts', () => {
  it('өгсөн мөчийн идэвхтэй хямдралуудыг асууна', async () => {
    const docs = [discount()]
    const find = vi.fn().mockResolvedValue({ docs })
    const now = new Date('2026-12-11T10:00:00Z')

    const result = await getActiveDiscounts({ find } as unknown as Payload, now)

    expect(result).toBe(docs)
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'discounts',
        where: activeNowWhere(now),
        pagination: false,
        depth: 0,
      }),
    )
  })
})

describe('activeNowWhere', () => {
  it('isActive, эхлэх ≤ now ≤ дуусах (хоосон огноо = хязгааргүй)', () => {
    const now = new Date('2026-12-11T10:00:00Z')
    expect(activeNowWhere(now)).toEqual({
      and: [
        { isActive: { equals: true } },
        {
          or: [
            { startsAt: { exists: false } },
            { startsAt: { less_than_equal: '2026-12-11T10:00:00.000Z' } },
          ],
        },
        {
          or: [
            { endsAt: { exists: false } },
            { endsAt: { greater_than_equal: '2026-12-11T10:00:00.000Z' } },
          ],
        },
      ],
    })
  })
})

describe('resolveDeliveryFee', () => {
  const flat: DeliverySettings = {
    mode: 'flat',
    flatFee: 10_000,
    countrysideFee: 25_000,
    freeShippingThreshold: 1_000_000,
  }
  const perDistrict: DeliverySettings = {
    mode: 'per_district',
    districtFees: [
      { district: 'bayangol', fee: 8_000 },
      { district: 'nalaikh', fee: 20_000 },
    ],
    countrysideFee: 25_000,
    freeShippingThreshold: null,
  }

  it('очиж авах үнэгүй', () => {
    expect(resolveDeliveryFee(flat, 'pickup', null, 100)).toEqual({ fee: 0, waived: false })
  })

  it('УБ нэг дүн: дүүрэг сонгосон үед', () => {
    expect(resolveDeliveryFee(flat, 'ub_delivery', 'sukhbaatar', 100)).toEqual({
      fee: 10_000,
      waived: false,
    })
  })

  it('УБ хүргэлтэд дүүрэг сонгоогүй бол null', () => {
    expect(resolveDeliveryFee(flat, 'ub_delivery', null, 100)).toBeNull()
  })

  it('дүүрэг бүрээр: жагсаалтад байгаа дүүрэг', () => {
    expect(resolveDeliveryFee(perDistrict, 'ub_delivery', 'nalaikh', 100)?.fee).toBe(20_000)
  })

  it('дүүрэг бүрээр: жагсаалтад байхгүй дүүрэгт хүргэхгүй (null)', () => {
    expect(resolveDeliveryFee(perDistrict, 'ub_delivery', 'baganuur', 100)).toBeNull()
  })

  it('орон нутаг', () => {
    expect(resolveDeliveryFee(perDistrict, 'countryside', null, 100)?.fee).toBe(25_000)
  })

  it('босго ≤ барааны дүн бол хүргэлт үнэгүй (УБ, орон нутаг)', () => {
    expect(resolveDeliveryFee(flat, 'ub_delivery', 'bayangol', 1_000_000)).toEqual({
      fee: 0,
      waived: true,
    })
    expect(resolveDeliveryFee(flat, 'countryside', null, 1_200_000)).toEqual({
      fee: 0,
      waived: true,
    })
    expect(resolveDeliveryFee(flat, 'ub_delivery', 'bayangol', 999_999)?.fee).toBe(10_000)
  })

  it('тохиргоо хоосон бол 0', () => {
    expect(resolveDeliveryFee(null, 'countryside', null, 100)).toEqual({ fee: 0, waived: false })
    expect(resolveDeliveryFee(undefined, 'ub_delivery', 'bayangol', 100)).toEqual({
      fee: 0,
      waived: false,
    })
  })
})

describe('calculateOrderTotal', () => {
  it('барааны дүн + хүргэлт', () => {
    expect(calculateOrderTotal(1_062_500, 10_000)).toBe(1_072_500)
  })
})
