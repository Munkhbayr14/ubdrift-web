import { describe, expect, it } from 'vitest'

import type { QPayPaymentRow } from '../qpay/client'
import { summarizePayment } from './payment'

const row = (overrides: Partial<QPayPaymentRow> = {}): QPayPaymentRow => ({
  payment_id: 'p1',
  payment_status: 'PAID',
  payment_amount: '958000.00',
  payment_currency: 'MNT',
  ...overrides,
})

describe('summarizePayment', () => {
  it('төлөлтгүй бол төлөгдөөгүй', () => {
    expect(summarizePayment({ count: 0, rows: [] }, 958_000)).toEqual({
      paidAmount: 0,
      isPaid: false,
    })
  })

  it('дүн таарвал төлөгдсөн (QPay дүнг string-ээр буцаадаг)', () => {
    expect(summarizePayment({ count: 1, rows: [row()] }, 958_000).isPaid).toBe(true)
  })

  it('дутуу дүн төлөгдөөгүй', () => {
    const check = { count: 1, rows: [row({ payment_amount: 957_999 })] }
    expect(summarizePayment(check, 958_000)).toEqual({ paidAmount: 957_999, isPaid: false })
  })

  it('PAID биш, MNT биш төлөлтийг тооцохгүй', () => {
    const check = {
      count: 3,
      rows: [
        row({ payment_status: 'FAILED' }),
        row({ payment_currency: 'USD' }),
        row({ payment_amount: '100' }),
      ],
    }
    expect(summarizePayment(check, 958_000)).toEqual({ paidAmount: 100, isPaid: false })
  })

  it('хэд хэдэн төлөлтийн нийлбэр', () => {
    const check = {
      count: 2,
      rows: [row({ payment_amount: '458000' }), row({ payment_id: 'p2', payment_amount: '500000' })],
    }
    expect(summarizePayment(check, 958_000).isPaid).toBe(true)
  })

  it('0 дүнтэй захиалгыг хэзээ ч төлөгдсөн гэж үзэхгүй', () => {
    expect(summarizePayment({ count: 0, rows: [] }, 0).isPaid).toBe(false)
  })
})
