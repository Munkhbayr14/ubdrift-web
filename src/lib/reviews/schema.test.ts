import { describe, expect, it } from 'vitest'

import { REVIEW_LIMITS, validateReview } from './schema'

const valid = { name: '  Бат  ', text: ' Машин гоё байна. ', rating: 5 }

describe('validateReview', () => {
  it('зөв өгөгдлийг цэвэрлэж буцаана', () => {
    expect(validateReview(valid)).toEqual({
      ok: true,
      data: { name: 'Бат', text: 'Машин гоё байна.', rating: 5 },
    })
  })

  it('клиентээс ирсэн төлөв зэрэг нэмэлт талбарыг хаяна', () => {
    const result = validateReview({ ...valid, status: 'published', showOnHome: true })
    expect(result.ok && Object.keys(result.data).sort()).toEqual(['name', 'rating', 'text'])
  })

  it('од 1–5 бүхэл тоо байна', () => {
    for (const rating of [0, 6, 4.5, -1, NaN, '5', null, undefined]) {
      const result = validateReview({ ...valid, rating })
      expect(result.ok ? null : result.errors.rating, String(rating)).toBeDefined()
      expect(result.ok, String(rating)).toBe(false)
    }
  })

  it('хоосон болон хэт урт бичвэрийг зөвшөөрөхгүй', () => {
    const empty = validateReview(null)
    expect(empty.ok ? [] : Object.keys(empty.errors).sort()).toEqual(['name', 'rating', 'text'])
    const long = validateReview({
      rating: 5,
      name: 'а'.repeat(REVIEW_LIMITS.name + 1),
      text: 'а'.repeat(REVIEW_LIMITS.text + 1),
    })
    expect(long.ok ? [] : Object.keys(long.errors).sort()).toEqual(['name', 'text'])
  })
})
