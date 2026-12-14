/*
 * Имэйл илгээх (Brevo Transactional Email API) — ЗӨВХӨН server талд.
 * Тохиргоо: BREVO_API_KEY, EMAIL_FROM (Brevo дээр баталгаажуулсан илгээгч), wrangler secret.
 * Log-д хүлээн авагчийн хаяг, агуулга бичихгүй.
 */

const ENDPOINT = 'https://api.brevo.com/v3/smtp/email'
const REQUEST_TIMEOUT_MS = 10_000

export type Email = {
  to: string[]
  /** Хүлээн авагч "Reply" дарахад очих хаяг */
  replyTo?: string
  senderName: string
  subject: string
  html: string
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM)
}

export async function sendEmail({ to, replyTo, senderName, subject, html }: Email): Promise<void> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY ?? '',
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: process.env.EMAIL_FROM },
      to: to.map((email) => ({ email })),
      replyTo: replyTo ? { email: replyTo } : undefined,
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { code?: unknown } | null
    throw new Error(`Brevo ${response.status}${body?.code ? ` (${String(body.code)})` : ''}`)
  }
}
