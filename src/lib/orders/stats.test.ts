import { describe, expect, it } from 'vitest'

import { groupSalesByDay, startOfUbDay } from './stats'

describe('startOfUbDay', () => {
  it('Улаанбаатарын шөнө дундаас өдрийг тоолно (UTC+8)', () => {
    // 2026.12.13 00:30 УБ = 12.12 16:30 UTC
    expect(startOfUbDay(new Date('2026-12-12T16:30:00Z')).toISOString()).toBe(
      '2026-12-12T16:00:00.000Z',
    )
    expect(startOfUbDay(new Date('2026-12-12T15:59:00Z')).toISOString()).toBe(
      '2026-12-11T16:00:00.000Z',
    )
  })
})

describe('groupSalesByDay', () => {
  const now = new Date('2026-12-13T04:00:00Z') // 12.13 12:00 УБ

  it('өдөр бүрийн дүнг нэгтгэж, хоосон өдрийг 0 үлдээнэ', () => {
    const days = groupSalesByDay(
      [
        { paidAt: '2026-12-13T01:00:00Z', total: 100 },
        { paidAt: '2026-12-12T16:00:00Z', total: 50 }, // яг 12.13 00:00 УБ
        { paidAt: '2026-12-12T15:59:59Z', total: 7 }, // 12.12 23:59 УБ
        { paidAt: null, total: 999 },
      ],
      now,
      7,
    )
    expect(days).toHaveLength(7)
    expect(days.map((day) => day.total)).toEqual([0, 0, 0, 0, 0, 7, 150])
  })

  it('хүрээнээс өмнөх төлбөрийг тооцохгүй', () => {
    const days = groupSalesByDay([{ paidAt: '2026-12-01T00:00:00Z', total: 100 }], now, 7)
    expect(days.every((day) => day.total === 0)).toBe(true)
  })
})
