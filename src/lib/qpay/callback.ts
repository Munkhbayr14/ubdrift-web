/*
 * QPay callback URL-ийн token: HMAC-SHA256(QPAY_CALLBACK_SECRET, orderNumber).
 * Захиалга бүрт өөр, DB-д хадгалахгүй. Token зөв байсан ч callback өөрөө юуг ч баталгаажуулахгүй:
 * төлбөрийг заавал payment/check-ээр шалгана (lib/orders/settle.ts).
 */

const encoder = new TextEncoder()

function requireSecret(): string {
  const secret = process.env.QPAY_CALLBACK_SECRET
  if (!secret) throw new Error('QPAY_CALLBACK_SECRET тохируулаагүй байна')
  return secret
}

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = ''
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function createCallbackToken(orderNumber: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(requireSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return toBase64Url(await crypto.subtle.sign('HMAC', key, encoder.encode(orderNumber)))
}

/** Тогтмол хугацаат харьцуулалт (timing attack-аас сэргийлнэ) */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function verifyCallbackToken(
  orderNumber: string,
  token: string | null,
): Promise<boolean> {
  if (!token) return false
  return safeEqual(await createCallbackToken(orderNumber), token)
}

/** QPAY_CALLBACK_URL (жишээ: https://ubdrift.mn/api/qpay/callback) + ?order=&token= */
export async function buildCallbackUrl(orderNumber: string): Promise<string> {
  const base = process.env.QPAY_CALLBACK_URL
  if (!base) throw new Error('QPAY_CALLBACK_URL тохируулаагүй байна')
  const url = new URL(base)
  url.searchParams.set('order', orderNumber)
  url.searchParams.set('token', await createCallbackToken(orderNumber))
  return url.toString()
}
