import { once } from 'node:events'
import { type AddressInfo, connect, createServer, type Server } from 'node:net'
import { afterEach, describe, expect, it } from 'vitest'

import { deliver } from './smtp'

let server: Server | undefined
afterEach(() => server?.close())

/** Хуурамч SMTP сервер. `replies` нь командын эхний үгээр анхдагч хариуг солино. */
async function start(replies: Record<string, string> = {}) {
  const received: string[] = []
  server = createServer((socket) => {
    let buffer = ''
    let isData = false
    socket.write('220 test ESMTP\r\n')
    socket.on('data', (chunk) => {
      buffer += chunk
      for (let end; (end = buffer.indexOf(isData ? '\r\n.\r\n' : '\r\n')) >= 0;) {
        const line = buffer.slice(0, end)
        buffer = buffer.slice(end + (isData ? 5 : 2))
        received.push(line)
        const name = isData ? 'BODY' : line.split(' ')[0]
        isData = name === 'DATA'
        const defaults: Record<string, string> = {
          EHLO: '250-test\r\n250-AUTH PLAIN\r\n250 SIZE',
          AUTH: '235 2.7.0 ok',
          DATA: '354 go',
          QUIT: '221 bye',
        }
        socket.write(`${replies[name] ?? defaults[name] ?? '250 2.1.0 ok'}\r\n`)
      }
    })
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const socket = connect((server.address() as AddressInfo).port, '127.0.0.1')
  return { socket, received }
}

const delivery = {
  user: 'shop@gmail.com',
  password: 'app-password',
  to: ['bat@example.com', 'admin@example.com'],
  message: 'Subject: test\r\n\r\nPHA+',
}

describe('deliver', () => {
  it('нэвтэрч, бүх хүлээн авагчид нэг имэйл дамжуулна', async () => {
    const { socket, received } = await start()
    await deliver(socket, delivery)
    socket.end()
    expect(received.slice(0, 7)).toEqual([
      'EHLO [127.0.0.1]',
      `AUTH PLAIN ${Buffer.from('\0shop@gmail.com\0app-password').toString('base64')}`,
      'MAIL FROM:<shop@gmail.com>',
      'RCPT TO:<bat@example.com>',
      'RCPT TO:<admin@example.com>',
      'DATA',
      delivery.message,
    ])
  })

  it('алдаанд код нь орно, нууц үг болон хаяг орохгүй', async () => {
    const { socket } = await start({
      AUTH: '535-5.7.8 bad\r\n535 5.7.8 shop@gmail.com app-password',
    })
    await expect(deliver(socket, delivery)).rejects.toThrow(/^SMTP AUTH: 535 5\.7\.8$/)
  })

  it('хүлээн авагчийг татгалзвал агуулгыг илгээхгүй', async () => {
    const { socket, received } = await start({ RCPT: '550 5.1.1 no such user' })
    await expect(deliver(socket, delivery)).rejects.toThrow('SMTP RCPT: 550 5.1.1')
    expect(received).not.toContain('DATA')
  })
})
