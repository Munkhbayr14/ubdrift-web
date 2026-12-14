/** Монгол утасны дугаар: яг 8 оронтой тоо (зай, зураасгүй). */
export const PHONE_PATTERN = /^\d{8}$/

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value)
}

/** "9911 2233", "9911-2233" гэж бичсэнийг зөвшөөрнө */
export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, '')
}
