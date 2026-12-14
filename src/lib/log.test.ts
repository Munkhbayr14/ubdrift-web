import { describe, expect, it } from 'vitest'

import { errorMessage } from './log'

describe('errorMessage', () => {
  it('DB алдаанаас захиалагчийн утгуудыг хасаж, шалтгааныг үлдээнэ', () => {
    const error = new Error('Failed query: insert into "orders" values (?)\nparams: Бат,99112233', {
      cause: new Error('D1_ERROR: no such column'),
    })
    expect(errorMessage(error)).toBe(
      'Failed query: insert into "orders" values (?) (D1_ERROR: no such column)',
    )
  })

  it('Error биш утгыг текст болгоно', () => {
    expect(errorMessage('таслагдсан')).toBe('таслагдсан')
  })
})
