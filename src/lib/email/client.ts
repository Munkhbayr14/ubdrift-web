import { connect } from 'node:tls'

import { buildMessage, type Email } from './message'
import { deliver } from './smtp'

/*
 * Имэйлийг дэлгүүрийн Gmail хаягаас шууд илгээнэ — ЗӨВХӨН server талд.
 * Тохиргоо: GMAIL_USER, GMAIL_APP_PASSWORD (Google-ийн "App password"), wrangler secret.
 * Workers node:tls-ийг дэмждэг, 465 порт нээлттэй (25 нь хаалттай).
 */

const HOST = 'smtp.gmail.com'
const PORT = 465
const TIMEOUT_MS = 15_000

export function isEmailConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)
}

export async function sendEmail(email: Email): Promise<void> {
  const user = process.env.GMAIL_USER ?? ''
  const password = process.env.GMAIL_APP_PASSWORD ?? ''
  const message = buildMessage(user, email)

  const socket = connect({ host: HOST, port: PORT, servername: HOST })
  // Имэйл явсны дараа холболт тасрахад баригдаагүй алдаа үүсэхгүй. Дундуур нь тасарвал deliver шиднэ.
  socket.on('error', () => {})
  const timer = setTimeout(() => socket.destroy(new Error('SMTP: хугацаа хэтэрлээ')), TIMEOUT_MS)
  try {
    await deliver(socket, { user, password, to: email.to, message })
  } finally {
    clearTimeout(timer)
    socket.end()
  }
}
