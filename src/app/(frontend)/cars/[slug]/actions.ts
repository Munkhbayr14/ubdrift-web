'use server'

import { errorMessage, log } from '@/lib/log'
import { loadPayload } from '@/lib/payload'
import { isRateLimited, RATE_LIMIT_MESSAGE } from '@/lib/rate-limit'
import { validateReview, type ReviewErrors } from '@/lib/reviews/schema'

export type SubmitReviewResult =
  { ok: true } | { ok: false; errors: ReviewErrors } | { ok: false; message: string }

/**
 * Хэрэглэгчийн сэтгэгдлийг хадгална. Үргэлж "Шинэ" төлөвтэй үүснэ: admin "Сайтад гаргах" дарж
 * байж сайтад харагдана.
 */
export async function submitReview(input: {
  productId: number
  name: string
  text: string
  rating: number
  /** Хүнд харагдахгүй талбар. Бөглөгдсөн бол автомат программ (спам) */
  website: string
}): Promise<SubmitReviewResult> {
  try {
    const checked = validateReview(input)
    if (!checked.ok) return checked
    // Спамд амжилттай мэт хариулж, хадгалахгүй
    if (input.website) return { ok: true }
    if (await isRateLimited('review')) return { ok: false, message: RATE_LIMIT_MESSAGE }

    const payload = await loadPayload()
    const productId = Number(input.productId) || 0
    const { totalDocs } = await payload.count({
      collection: 'products',
      where: { id: { equals: productId }, status: { equals: 'published' } },
    })
    if (totalDocs === 0) return { ok: false, message: 'Энэ бараа сайтад байхгүй болсон байна.' }

    await payload.create({
      collection: 'testimonials',
      data: {
        ...checked.data,
        product: productId,
        status: 'new',
        showOnHome: true,
      },
    })
    return { ok: true }
  } catch (error) {
    log('error', 'reviews.submit', 'сэтгэгдэл хадгалж чадсангүй', { error: errorMessage(error) })
    return { ok: false, message: 'Алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу.' }
  }
}
