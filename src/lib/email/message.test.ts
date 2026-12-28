import { describe, expect, it } from 'vitest'

import { buildMessage } from './message'

const email = {
  to: ['bat@example.com', 'admin@example.com'],
  replyTo: 'shop@example.com',
  senderName: 'Дрифт дэлгүүр',
  subject: 'RC-261228-ABCDEF захиалгын төлбөр амжилттай боллоо, баярлалаа',
  html: `<p>${'Төлбөр амжилттай. '.repeat(20)}</p>`,
}

function decodeHeader(message: string, name: string): string {
  const raw = new RegExp(`^${name}: ((?:.*\r\n )*.*)\r\n`, 'm').exec(message)![1]
  return raw
    .replace(/\r\n /g, '')
    .replace(/=\?UTF-8\?B\?(.*?)\?=/g, (_, part) => Buffer.from(part, 'base64').toString())
}

describe('buildMessage', () => {
  const message = buildMessage('shop@gmail.com', email, new Date('2026-12-28T09:30:00Z'))

  it('кирилл гарчиг, нэр, агуулга бүрэн уншигдана', () => {
    expect(decodeHeader(message, 'Subject')).toBe(email.subject)
    expect(decodeHeader(message, 'From')).toBe('Дрифт дэлгүүр <shop@gmail.com>')
    expect(message).toContain('Date: Mon, 28 Dec 2026 09:30:00 +0000\r\n')
    const body = message.split('\r\n\r\n')[1]
    expect(Buffer.from(body, 'base64').toString()).toBe(email.html)
  })

  it('мөр бүр ASCII бөгөөд 78 тэмдэгтээс хэтрэхгүй', () => {
    for (const line of message.split('\r\n')) expect(line).toMatch(/^[\x20-\x7e]{0,78}$/)
  })

  it('хаягаар дамжуулж header, хүлээн авагч нэмж болохгүй', () => {
    for (const bad of ['a@b.mn\r\nBcc: x@y.mn', 'a@b.mn>,<x@y.mn', 'a b@c.mn', '']) {
      expect(() => buildMessage('shop@gmail.com', { ...email, to: [bad] })).toThrow()
    }
    expect(() =>
      buildMessage('shop@gmail.com', { ...email, replyTo: 'a@b.mn\r\nBcc: x@y.mn' }),
    ).toThrow()
  })
})
