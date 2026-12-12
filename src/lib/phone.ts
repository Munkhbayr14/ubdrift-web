/** Монгол утасны дугаар: яг 8 оронтой тоо (зай, зураасгүй). */
export const PHONE_PATTERN = /^\d{8}$/

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value)
}
