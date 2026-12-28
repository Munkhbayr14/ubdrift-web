import { describe, expect, it } from 'vitest'

import type { Order } from '@/payload-types'

import { adminExtraPaymentEmail, adminPaidEmail, customerPaidEmail } from './template'

const order = {
  id: 7,
  orderNumber: 'RC-261214-ABCD',
  status: 'paid',
  paidAt: '2026-12-14T05:44:00.000Z',
  items: [
    { productId: 1, title: 'Drift Pro', scale: '1:10', qty: 2, discountedUnitPrice: 1_250_000 },
  ],
  deliveryMethod: 'ub_delivery',
  deliveryFee: 5000,
  total: 2_505_000,
  customer: {
    name: '<img src=x onerror=alert(1)>',
    phone: '99112233',
    email: 'bat@example.com',
    district: 'bayangol',
    address: '15-р байр',
    note: 'Орц "12"',
  },
} as unknown as Order

const input = { order, shopName: 'UB Drift', shopPhone: '88112233', origin: 'https://ubdrift.mn' }

describe('төлбөрийн имэйл', () => {
  it('захиалагчид дүн, төлөв харах холбоос очно', () => {
    const { subject, html } = customerPaidEmail(input)
    expect(subject).toBe('RC-261214-ABCD захиалгын төлбөр амжилттай')
    expect(html).toContain('2,500,000₮')
    expect(html).toContain('2,505,000₮')
    expect(html).toContain('https://ubdrift.mn/order/RC-261214-ABCD?phone=99112233')
  })

  it('admin-д холбоо барих мэдээлэл, admin-ы холбоос очно', () => {
    const { subject, html } = adminPaidEmail(input)
    expect(subject).toBe('Шинэ захиалга RC-261214-ABCD: 2,505,000₮')
    expect(html).toContain('bat@example.com')
    expect(html).toContain('2026.12.14 13:44')
    expect(html).toContain('https://ubdrift.mn/admin/collections/orders/7')
  })

  it('цуцалсан захиалгад мөнгө орвол буцаахыг, бусад үед давхар төлснийг хэлнэ', () => {
    const extra = { ...input, paidAmount: 2_505_000 }
    const cancelled = adminExtraPaymentEmail({
      ...extra,
      order: { ...order, status: 'cancelled' } as Order,
    })
    expect(cancelled.subject).toBe('Анхаар: RC-261214-ABCD захиалгад 2,505,000₮ орлоо')
    expect(cancelled.html).toContain('Цуцалсан захиалгад төлбөр орлоо')
    expect(cancelled.html).not.toContain('<img')
    expect(adminExtraPaymentEmail(extra).html).toContain('давхар төлөгдсөн')
  })

  it('захиалагчийн бичсэн HTML ажиллахгүй', () => {
    for (const { html } of [customerPaidEmail(input), adminPaidEmail(input)]) {
      expect(html).not.toContain('<img')
      expect(html).toContain('&lt;img src=x')
    }
    expect(adminPaidEmail(input).html).toContain('Орц &quot;12&quot;')
  })
})
