/*
 * Сэтгэгдлийн формын validation. Клиент (формын алдаа) болон сервер (submitReview) ижил функц
 * ашиглана. Клиентийн шалгалтыг тойрсон ч сервер дахин шалгана.
 */

export const REVIEW_LIMITS = { name: 80, text: 1000 } as const

export type ReviewData = { name: string; text: string; rating: number }
export type ReviewErrors = Partial<Record<keyof ReviewData, string>>
export type ReviewValidation = { ok: true; data: ReviewData } | { ok: false; errors: ReviewErrors }

const trimmed = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export function validateReview(input: unknown): ReviewValidation {
  const raw = (input ?? {}) as Record<string, unknown>
  const errors: ReviewErrors = {}

  const rating = typeof raw.rating === 'number' ? raw.rating : 0
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    errors.rating = 'Одны тоогоо сонгоно уу'

  const name = trimmed(raw.name)
  if (!name) errors.name = 'Нэрээ оруулна уу'
  else if (name.length > REVIEW_LIMITS.name) {
    errors.name = `Нэр ${REVIEW_LIMITS.name} тэмдэгтээс ихгүй байна`
  }

  const text = trimmed(raw.text)
  if (!text) errors.text = 'Сэтгэгдлээ бичнэ үү'
  else if (text.length > REVIEW_LIMITS.text) {
    errors.text = `Сэтгэгдэл ${REVIEW_LIMITS.text} тэмдэгтээс ихгүй байна`
  }

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, data: { name, text, rating } }
}
