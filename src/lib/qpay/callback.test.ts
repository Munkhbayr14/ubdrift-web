import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { buildCallbackUrl, createCallbackToken, verifyCallbackToken } from './callback'

describe('QPay callback token', () => {
  const env = { ...process.env }

  beforeEach(() => {
    process.env.QPAY_CALLBACK_SECRET = 'test-secret'
    process.env.QPAY_CALLBACK_URL = 'https://shop.example/api/qpay/callback'
  })
  afterEach(() => {
    process.env = { ...env }
  })

  it('ижил захиалгад ижил, өөр захиалгад өөр token', async () => {
    const a = await createCallbackToken('RC-261212-ABCD')
    expect(await createCallbackToken('RC-261212-ABCD')).toBe(a)
    expect(await createCallbackToken('RC-261212-ABCE')).not.toBe(a)
    expect(a).toMatch(/^[\w-]{43}$/)
  })

  it('зөв token-ийг хүлээн авч, бусдыг татгалзана', async () => {
    const token = await createCallbackToken('RC-261212-ABCD')
    expect(await verifyCallbackToken('RC-261212-ABCD', token)).toBe(true)
    expect(await verifyCallbackToken('RC-261212-ABCE', token)).toBe(false)
    expect(await verifyCallbackToken('RC-261212-ABCD', `${token.slice(0, -1)}x`)).toBe(false)
    expect(await verifyCallbackToken('RC-261212-ABCD', null)).toBe(false)
  })

  it('нууц солигдвол хуучин token хүчингүй', async () => {
    const token = await createCallbackToken('RC-261212-ABCD')
    process.env.QPAY_CALLBACK_SECRET = 'other-secret'
    expect(await verifyCallbackToken('RC-261212-ABCD', token)).toBe(false)
  })

  it('callback URL-д order, token нэмнэ', async () => {
    const url = new URL(await buildCallbackUrl('RC-261212-ABCD'))
    expect(url.origin + url.pathname).toBe('https://shop.example/api/qpay/callback')
    expect(url.searchParams.get('order')).toBe('RC-261212-ABCD')
    expect(url.searchParams.get('token')).toBe(await createCallbackToken('RC-261212-ABCD'))
  })

  it('нууц тохируулаагүй бол алдаа', async () => {
    delete process.env.QPAY_CALLBACK_SECRET
    await expect(createCallbackToken('RC-261212-ABCD')).rejects.toThrow('QPAY_CALLBACK_SECRET')
  })
})
