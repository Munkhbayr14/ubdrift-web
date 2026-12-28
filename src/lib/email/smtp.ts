import type { Duplex } from 'node:stream'

/*
 * SMTP-ээр нэг имэйл дамжуулах (RFC 5321). Холболт аль хэдийн TLS-ээр шифрлэгдсэн байх ёстой.
 * Алдаанд зөвхөн алхам, хариуны код орно: нууц үг, хүлээн авагчийн хаяг log-д гарахгүй.
 */

export type SmtpDelivery = {
  user: string
  password: string
  to: string[]
  /** buildMessage-ийн үр дүн */
  message: string
}

// Олон мөрт хариу "250-..." мөрүүдээр үргэлжилж, "250 ..." мөрөөр дуусна
const REPLY = /^(?:\d{3}-[^\n]*\n)*(\d{3})(?: ([^\n]*))?\r?\n/

async function* readReplies(socket: Duplex): AsyncGenerator<{ code: number; text: string }> {
  let buffer = ''
  for await (const chunk of socket) {
    buffer += String(chunk)
    for (let match = REPLY.exec(buffer); match; match = REPLY.exec(buffer)) {
      buffer = buffer.slice(match[0].length)
      yield { code: Number(match[1]), text: match[2] ?? '' }
    }
  }
}

export async function deliver(
  socket: Duplex,
  { user, password, to, message }: SmtpDelivery,
): Promise<void> {
  const replies = readReplies(socket)

  const expectReply = async (step: string, expected: number) => {
    const { value: reply } = await replies.next()
    if (!reply) throw new Error(`SMTP ${step}: холболт тасарлаа`)
    if (reply.code !== expected) {
      const detail = /^\d\.\d+\.\d+/.exec(reply.text)?.[0]
      throw new Error(`SMTP ${step}: ${reply.code}${detail ? ` ${detail}` : ''}`)
    }
  }
  const command = (step: string, line: string, expected: number) => {
    socket.write(`${line}\r\n`)
    return expectReply(step, expected)
  }

  await expectReply('CONNECT', 220)
  await command('EHLO', 'EHLO [127.0.0.1]', 250)
  const credentials = Buffer.from(`\0${user}\0${password}`).toString('base64')
  await command('AUTH', `AUTH PLAIN ${credentials}`, 235)
  await command('MAIL', `MAIL FROM:<${user}>`, 250)
  for (const email of to) await command('RCPT', `RCPT TO:<${email}>`, 250)
  await command('DATA', 'DATA', 354)
  // Агуулга base64 тул "." -ээр эхэлсэн мөр байхгүй (dot-stuffing хэрэггүй)
  await command('SEND', `${message}\r\n.`, 250)
  socket.write('QUIT\r\n')
}
