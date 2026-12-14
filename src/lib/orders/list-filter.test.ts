import { describe, expect, it } from 'vitest'

import { parseOrderWhere, toOrderWhere } from './list-filter'

describe('захиалгын жагсаалтын шүүлтүүр', () => {
  it('огноог Улаанбаатарын өдрийн эхлэл, төгсгөл болгоно', () => {
    expect(toOrderWhere({ status: 'paid', from: '2026-12-11', to: '2026-12-12' })).toEqual({
      or: [
        {
          and: [
            { status: { equals: 'paid' } },
            { createdAt: { greater_than_equal: '2026-12-10T16:00:00.000Z' } },
            { createdAt: { less_than: '2026-12-12T16:00:00.000Z' } },
          ],
        },
      ],
    })
  })

  it('шүүлтүүргүй бол хоосон', () => {
    expect(toOrderWhere({ status: null, from: '', to: '' })).toEqual({})
    expect(parseOrderWhere(undefined)).toEqual({ status: null, from: '', to: '' })
  })

  it('URL-аас буцааж уншина', () => {
    const filter = { status: 'shipped', from: '2026-12-01', to: '2026-12-31' } as const
    expect(parseOrderWhere(toOrderWhere(filter))).toEqual(filter)
  })

  it('танихгүй төлвийг үл тооно', () => {
    expect(parseOrderWhere({ or: [{ and: [{ status: { equals: 'x' } }] }] }).status).toBeNull()
  })
})
