import { describe, expect, it } from 'vitest'

import type { PricingDiscount } from '../pricing'
import { NO_SCALE } from '../scale'
import { buildQuote, parseQuoteRequest, type QuoteProduct } from './quote'

const product = (overrides: Partial<QuoteProduct> & Pick<QuoteProduct, 'id'>): QuoteProduct => ({
  title: `Машин ${overrides.id}`,
  slug: `mashin-${overrides.id}`,
  scale: '1:10',
  price: 100_000,
  stock: 10,
  category: 1,
  images: [
    {
      id: 9,
      alt: 'Зураг',
      url: '/api/media/file/a.png',
      width: 1200,
      height: 900,
      updatedAt: '',
      createdAt: '',
    },
  ],
  ...overrides,
})

const rwdSale: PricingDiscount = {
  id: 1,
  name: 'Хямдрал',
  type: 'percent',
  value: 15,
  appliesTo: 'categories',
  categories: [1],
  products: null,
  showBadge: true,
}

describe('parseQuoteRequest', () => {
  it('зөв body-г уншиж, давхардлыг нэгтгэнэ', () => {
    expect(
      parseQuoteRequest({
        items: [
          { productId: 1, qty: 2, seenPrice: 85_000 },
          { productId: 1, qty: 3 },
          { productId: 2, qty: 1, seenPrice: -5 },
        ],
      }),
    ).toEqual({
      ok: true,
      items: [
        { productId: 1, qty: 5 },
        { productId: 2, qty: 1 },
      ],
    })
  })

  it('буруу body-г татгалзана', () => {
    expect(parseQuoteRequest(null).ok).toBe(false)
    expect(parseQuoteRequest({ items: 'x' }).ok).toBe(false)
    expect(parseQuoteRequest({ items: [{ productId: 1, qty: 0 }] }).ok).toBe(false)
    expect(parseQuoteRequest({ items: [{ productId: 1.5, qty: 1 }] }).ok).toBe(false)
    expect(parseQuoteRequest({ items: [{ productId: 1, qty: 100 }] }).ok).toBe(false)
    expect(
      parseQuoteRequest({
        items: Array.from({ length: 51 }, (_, i) => ({ productId: i + 1, qty: 1 })),
      }).ok,
    ).toBe(false)
  })

  it('клиентийн үнийг (price гэх мэт) огт уншихгүй', () => {
    const result = parseQuoteRequest({ items: [{ productId: 1, qty: 1, price: 1, finalPrice: 1 }] })
    expect(result).toEqual({ ok: true, items: [{ productId: 1, qty: 1 }] })
  })
})

describe('buildQuote', () => {
  it('pricing.ts-ээр мөр, нийт дүнг тооцно', () => {
    const quote = buildQuote(
      [
        { productId: 1, qty: 2 },
        { productId: 2, qty: 1 },
      ],
      [product({ id: 1 }), product({ id: 2, category: 2, price: 50_000 })],
      [rwdSale],
      300_000,
    )
    expect(
      quote.lines.map((l) => [l.unitPrice, l.unitFinalPrice, l.lineTotal, l.lineDiscount]),
    ).toEqual([
      [100_000, 85_000, 170_000, 30_000],
      [50_000, 50_000, 50_000, 0],
    ])
    expect(quote).toMatchObject({
      subtotal: 220_000,
      discountTotal: 30_000,
      itemCount: 3,
      freeShippingThreshold: 300_000,
      warnings: [],
    })
    expect(quote.lines[0]).toMatchObject({
      discountLabel: '-15%',
      image: { url: '/api/media/file/a.png' },
    })
  })

  it('масштабгүй бараа (сэлбэг) масштабгүйгээр гарна', () => {
    const quote = buildQuote(
      [
        { productId: 1, qty: 1 },
        { productId: 2, qty: 1 },
      ],
      [product({ id: 1 }), product({ id: 2, scale: NO_SCALE })],
      [],
      null,
    )
    expect(quote.lines.map((l) => l.scale)).toEqual(['1:10', null])
  })

  it('үлдэгдэл хүрэлцэхгүй бол тоог багасгаж анхааруулна', () => {
    const quote = buildQuote([{ productId: 1, qty: 5 }], [product({ id: 1, stock: 2 })], [], null)
    expect(quote.lines[0]).toMatchObject({ qty: 2, stock: 2, lineTotal: 200_000 })
    expect(quote.warnings).toEqual([
      expect.objectContaining({ productId: 1, kind: 'insufficient_stock' }),
    ])
  })

  it('олдоогүй (нийтлэгдээгүй) болон дууссан бараа тооцоонд орохгүй', () => {
    const quote = buildQuote(
      [
        { productId: 1, qty: 1 },
        { productId: 2, qty: 1 },
        { productId: 3, qty: 1 },
      ],
      [product({ id: 2, stock: 0 }), product({ id: 3 })],
      [],
      null,
    )
    expect(quote.lines.map((l) => [l.productId, l.available, l.qty])).toEqual([
      [1, false, 0],
      [2, false, 0],
      [3, true, 1],
    ])
    expect(quote.lines[1].title).toBe('Машин 2')
    expect(quote.subtotal).toBe(100_000)
    expect(quote.itemCount).toBe(1)
    expect(quote.warnings.map((w) => [w.productId, w.kind])).toEqual([
      [1, 'unavailable'],
      [2, 'unavailable'],
    ])
  })

  it('өмнө харсан үнээс өөр бол "үнэ өөрчлөгдсөн" анхааруулга, тооцоонд DB-ийн үнэ', () => {
    const quote = buildQuote(
      [
        { productId: 1, qty: 1, seenPrice: 90_000 },
        { productId: 2, qty: 1, seenPrice: 100_000 },
      ],
      [product({ id: 1 }), product({ id: 2 })],
      [],
      null,
    )
    expect(quote.subtotal).toBe(200_000)
    expect(quote.warnings).toEqual([
      {
        productId: 1,
        kind: 'price_changed',
        message: '“Машин 1” үнэ 90,000₮ → 100,000₮ болж өөрчлөгдлөө.',
      },
    ])
  })
})
