import { describe, expect, it } from 'vitest'

import {
  ORDER_STATUSES,
  PAID_STATUSES,
  nextOrderStep,
  previousOrderStatus,
  statusChangeError,
  type OrderStatus,
} from './status'

describe('statusChangeError', () => {
  it('үндсэн урсгалын алхам бүрийг зөвшөөрнө', () => {
    expect(statusChangeError('pending_payment', 'paid')).toBeNull()
    expect(statusChangeError('paid', 'preparing')).toBeNull()
    expect(statusChangeError('preparing', 'shipped')).toBeNull()
    expect(statusChangeError('shipped', 'delivered')).toBeNull()
  })

  it('цуцлахыг хүлээгдэж буй болон төлөгдсөн бүх төлвөөс зөвшөөрнө', () => {
    for (const status of ['pending_payment', ...PAID_STATUSES] as const) {
      expect(statusChangeError(status, 'cancelled')).toBeNull()
    }
  })

  it('төлөгдсөн захиалга "хүлээгдэж буй" руу буцахгүй (хуучирсан form хадгалах үед)', () => {
    for (const status of PAID_STATUSES) {
      expect(statusChangeError(status, 'pending_payment')).toContain('дахин ачаална уу')
    }
  })

  it('төлбөргүй захиалгыг бэлтгэх, илгээх боломжгүй', () => {
    for (const status of ['preparing', 'shipped', 'delivered'] as const) {
      expect(statusChangeError('pending_payment', status)).toContain('Төлбөр ороогүй')
    }
  })

  it('цуцалсан захиалга эцсийн', () => {
    expect(statusChangeError('cancelled', 'paid')).not.toBeNull()
    expect(statusChangeError('cancelled', 'cancelled')).toBeNull()
  })
})

describe('nextOrderStep, previousOrderStatus', () => {
  function walk(isPickup: boolean): OrderStatus[] {
    const path: OrderStatus[] = ['pending_payment']
    for (
      let step = nextOrderStep(path[0], isPickup);
      step;
      step = nextOrderStep(step.to, isPickup)
    ) {
      path.push(step.to)
    }
    return path
  }

  it('хүргэлттэй захиалга бүх алхмаар дамжина', () => {
    expect(walk(false)).toEqual(['pending_payment', 'paid', 'preparing', 'shipped', 'delivered'])
  })

  it('ирж авах захиалга "Илгээсэн" алхамгүй', () => {
    expect(walk(true)).toEqual(['pending_payment', 'paid', 'preparing', 'delivered'])
  })

  it('буцаах алхам нь өмнөх төлөв рүү очно, "Төлөгдсөн"-өөс цааш буцахгүй', () => {
    for (const isPickup of [true, false]) {
      const path = walk(isPickup)
      for (let i = 2; i < path.length; i++) {
        expect(previousOrderStatus(path[i], isPickup)).toBe(path[i - 1])
      }
      expect(previousOrderStatus('paid', isPickup)).toBeNull()
      expect(previousOrderStatus('cancelled', isPickup)).toBeNull()
    }
  })

  it('товч бүрийн шилжилтийг сервер зөвшөөрнө', () => {
    for (const { value } of ORDER_STATUSES) {
      for (const isPickup of [true, false]) {
        const next = nextOrderStep(value, isPickup)?.to
        const previous = previousOrderStatus(value, isPickup)
        if (next) expect(statusChangeError(value, next)).toBeNull()
        if (previous) expect(statusChangeError(value, previous)).toBeNull()
      }
    }
  })
})
