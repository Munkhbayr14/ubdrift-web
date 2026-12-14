import { describe, expect, it } from 'vitest'

import { formatAmount } from './format'
import { caretAfterDigits, parseMoneyInput } from './money-input'

describe('parseMoneyInput', () => {
  it.each([
    ['1599999', 1599999],
    ['1,599,999', 1599999],
    ['1,250,000₮', 1250000],
    ['1 250 000 ₮', 1250000],
    ['1.250.000', 1250000],
    ['1250.50', 1250],
    ['1250.50₮', 1250],
    ['1250.', 1250],
    ['05', 5],
    ['0', 0],
    ['-5', 5],
    ['', null],
    ['үнэ', null],
  ])('%j → %j', (text, expected) => {
    expect(parseMoneyInput(text)).toBe(expected)
  })

  it('таслалтай харуулсан дүн буцаад ижил тоо болно', () => {
    for (const amount of [0, 999, 1000, 1599999, 999999999999]) {
      expect(parseMoneyInput(formatAmount(amount))).toBe(amount)
    }
  })
})

describe('caretAfterDigits', () => {
  it('курсор таслалаас үл хамааран нэг цифрийн ард үлдэнэ', () => {
    expect(caretAfterDigits('1,250,000', 0)).toBe(0)
    expect(caretAfterDigits('1,250,000', 1)).toBe(1)
    expect(caretAfterDigits('1,250,000', 2)).toBe(3)
    expect(caretAfterDigits('1,250,000', 7)).toBe(9)
    expect(caretAfterDigits('5', 2)).toBe(1)
  })
})
