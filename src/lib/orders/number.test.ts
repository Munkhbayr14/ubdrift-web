import { describe, expect, it } from 'vitest'

import { generateOrderNumber, isOrderNumber } from './number'

describe('generateOrderNumber', () => {
  it('RC-YYMMDD-XXXXXX, огноо Улаанбаатарын цагаар', () => {
    // UTC 2026-12-11 17:30 = УБ 2026-12-12 01:30
    const value = generateOrderNumber(new Date('2026-12-11T17:30:00Z'))
    expect(value).toMatch(/^RC-261212-[2-9A-HJ-NP-Z]{6}$/)
    expect(isOrderNumber(value)).toBe(true)
  })

  it('санамсаргүй хэсэг давтагдахгүй (практикт)', () => {
    const values = new Set(Array.from({ length: 200 }, () => generateOrderNumber()))
    expect(values.size).toBeGreaterThan(195)
  })
})

describe('isOrderNumber', () => {
  it('хуучин 4, шинэ 6 тэмдэгттэй дугаарыг хоёуланг таньна', () => {
    expect(isOrderNumber('RC-261212-ABCD')).toBe(true)
    expect(isOrderNumber('RC-261212-ABCDEF')).toBe(true)
    expect(isOrderNumber('RC-261212-ABCDE')).toBe(false)
  })

  it('буруу форматыг хүлээж авахгүй', () => {
    for (const value of ['RC-261212-0OI1', '261212-12345', 'RC-2612-ABCD', 'rc-261212-abcd', '']) {
      expect(isOrderNumber(value)).toBe(false)
    }
  })
})
