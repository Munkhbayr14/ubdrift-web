import { randomUUID } from 'node:crypto'

/*
 * Имэйлийн текстийг (MIME) угсрах цэвэр функц, тестлэгдэнэ.
 * Кирилл гарчиг, нэр, агуулгыг base64 болгодог тул мөр бүр ASCII, 76 тэмдэгтээс хэтрэхгүй.
 */

export type Email = {
  to: string[]
  /** Хүлээн авагч "Reply" дарахад очих хаяг */
  replyTo?: string
  senderName: string
  subject: string
  html: string
}

// Зай, мөр таслагч, <> орвол илүү header эсвэл SMTP команд шургуулж болох тул зөвшөөрөхгүй
const ADDRESS = /^[^\s<>,;:"()[\]\\@\p{Cc}]+@[^\s<>,;:"()[\]\\@\p{Cc}]+$/u

export function assertAddress(email: string): string {
  if (!ADDRESS.test(email)) throw new Error('Имэйл хаяг буруу байна')
  return email
}

/** RFC 2047: нэг хэсэг 75 тэмдэгтээс хэтрэхгүй, кирилл үсгийг дундуур нь таслахгүй */
function encodeHeader(value: string): string {
  const chunks: string[] = []
  let chunk = ''
  for (const char of value) {
    if (Buffer.byteLength(chunk + char) > 42) {
      chunks.push(chunk)
      chunk = ''
    }
    chunk += char
  }
  chunks.push(chunk)
  return chunks.map((part) => `=?UTF-8?B?${Buffer.from(part).toString('base64')}?=`).join('\r\n ')
}

export function buildMessage(from: string, email: Email, now = new Date()): string {
  const domain = assertAddress(from).split('@')[1]
  const body =
    Buffer.from(email.html)
      .toString('base64')
      .match(/.{1,76}/g) ?? []
  return [
    `From: ${encodeHeader(email.senderName)} <${from}>`,
    `To: ${email.to.map(assertAddress).join(',\r\n ')}`,
    ...(email.replyTo ? [`Reply-To: ${assertAddress(email.replyTo)}`] : []),
    `Subject: ${encodeHeader(email.subject)}`,
    `Date: ${now.toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${randomUUID()}@${domain}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    ...body,
  ].join('\r\n')
}
