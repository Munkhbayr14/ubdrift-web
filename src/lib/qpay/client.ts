/*
 * QPay Merchant V2 client — ЗӨВХӨН server талд (route handler, server action).
 * Credentials: QPAY_BASE_URL, QPAY_USERNAME, QPAY_PASSWORD, QPAY_INVOICE_CODE (wrangler secret).
 * Access token-ийг isolate-ийн санах ойд кэшилж, хугацаа дуусах/401 үед дахин авна.
 * Log-д token, нууц үг, QR бичихгүй: зөвхөн үйлдэл, HTTP статус, QPay-ийн алдааны код.
 */

const REQUEST_TIMEOUT_MS = 15_000
/** Token дуусахаас өмнө шинэчлэх зай */
const TOKEN_REFRESH_MARGIN_MS = 60_000

type QPayConfig = {
  baseUrl: string
  username: string
  password: string
  invoiceCode: string
}

export class QPayError extends Error {
  constructor(
    readonly operation: string,
    readonly status: number | null,
    readonly code: string | null,
  ) {
    super(`QPay ${operation} амжилтгүй (${status ?? 'network'}${code ? `, ${code}` : ''})`)
    this.name = 'QPayError'
  }
}

function readConfig(): QPayConfig {
  const config = {
    baseUrl: process.env.QPAY_BASE_URL?.replace(/\/+$/, '') ?? '',
    username: process.env.QPAY_USERNAME ?? '',
    password: process.env.QPAY_PASSWORD ?? '',
    invoiceCode: process.env.QPAY_INVOICE_CODE ?? '',
  }
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key)
  if (missing.length > 0) {
    logError('config', null, `тохиргоо дутуу: ${missing.join(', ')}`)
    throw new QPayError('config', null, 'MISSING_CONFIG')
  }
  return config
}

function logError(operation: string, status: number | null, detail: string) {
  console.error(JSON.stringify({ level: 'error', scope: 'qpay', operation, status, detail }))
}

/* ---------------------------- Token ---------------------------- */

type TokenResponse = {
  access_token: string
  refresh_token: string
  /** QPay: unix секунд (хугацаа дуусах мөч) */
  expires_in: number
  refresh_expires_in: number
}

type TokenCache = {
  accessToken: string
  expiresAt: number
  refreshToken: string
  refreshExpiresAt: number
}

let tokenCache: TokenCache | null = null
/** Зэрэг ирсэн хүсэлтүүд нэг token хүсэлтийг хуваалцана */
let tokenPromise: Promise<TokenCache> | null = null

/** QPay нь epoch секунд буцаадаг; харьцангуй секунд ирвэл ч зөв тооцно. */
function toExpiryMs(value: number): number {
  return value > 1_000_000_000 ? value * 1000 : Date.now() + value * 1000
}

async function fetchToken(
  config: QPayConfig,
  operation: 'auth' | 'refresh',
  authorization: string,
): Promise<TokenCache> {
  let response: Response
  try {
    response = await fetch(`${config.baseUrl}/v2/auth/${operation === 'auth' ? 'token' : 'refresh'}`, {
      method: 'POST',
      headers: { Authorization: authorization },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    logError(operation, null, (error as Error).name)
    throw new QPayError(operation, null, null)
  }
  if (!response.ok) {
    const code = await readErrorCode(response)
    logError(operation, response.status, code ?? 'unknown')
    throw new QPayError(operation, response.status, code)
  }
  const data = (await response.json()) as TokenResponse
  return {
    accessToken: data.access_token,
    expiresAt: toExpiryMs(data.expires_in),
    refreshToken: data.refresh_token,
    refreshExpiresAt: toExpiryMs(data.refresh_expires_in),
  }
}

async function obtainToken(config: QPayConfig): Promise<TokenCache> {
  const now = Date.now()
  if (tokenCache && tokenCache.refreshExpiresAt - TOKEN_REFRESH_MARGIN_MS > now) {
    try {
      return await fetchToken(config, 'refresh', `Bearer ${tokenCache.refreshToken}`)
    } catch {
      // Refresh бүтэлгүйтвэл нэвтрэх нэр, нууц үгээр шинээр авна
    }
  }
  const basic = btoa(`${config.username}:${config.password}`)
  return fetchToken(config, 'auth', `Basic ${basic}`)
}

async function getAccessToken(config: QPayConfig): Promise<string> {
  if (tokenCache && tokenCache.expiresAt - TOKEN_REFRESH_MARGIN_MS > Date.now()) {
    return tokenCache.accessToken
  }
  tokenPromise ??= obtainToken(config).finally(() => {
    tokenPromise = null
  })
  tokenCache = await tokenPromise
  return tokenCache.accessToken
}

/* ---------------------------- Request ---------------------------- */

async function readErrorCode(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { error?: unknown }
    return typeof body.error === 'string' ? body.error : null
  } catch {
    return null
  }
}

async function qpayRequest<T>(
  operation: string,
  path: string,
  init: { method: 'GET' | 'POST' | 'DELETE'; body?: unknown },
): Promise<T> {
  const config = readConfig()

  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await getAccessToken(config)
    let response: Response
    try {
      response = await fetch(`${config.baseUrl}${path}`, {
        method: init.method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (error) {
      logError(operation, null, (error as Error).name)
      throw new QPayError(operation, null, null)
    }

    // Token хүчингүй болсон (QPay талд цуцлагдсан гэх мэт): кэшийг цэвэрлээд нэг удаа дахин оролдоно
    if (response.status === 401 && attempt === 0) {
      tokenCache = null
      continue
    }
    if (!response.ok) {
      const code = await readErrorCode(response)
      logError(operation, response.status, code ?? 'unknown')
      throw new QPayError(operation, response.status, code)
    }
    return (await response.json()) as T
  }
  // 401 давтагдсан
  logError(operation, 401, 'unauthorized after token renewal')
  throw new QPayError(operation, 401, null)
}

/* ---------------------------- API ---------------------------- */

export type QPayDeeplink = {
  name: string
  description: string
  logo: string
  link: string
}

export type QPayInvoice = {
  invoiceId: string
  qrText: string
  /** base64 PNG */
  qrImage: string
  shortUrl: string
  urls: QPayDeeplink[]
}

type InvoiceResponse = {
  invoice_id: string
  qr_text: string
  qr_image: string
  qPay_shortUrl: string
  urls?: QPayDeeplink[]
}

export async function createInvoice(input: {
  senderInvoiceNo: string
  amount: number
  description: string
  callbackUrl: string
}): Promise<QPayInvoice> {
  const { invoiceCode } = readConfig()
  const data = await qpayRequest<InvoiceResponse>('invoice.create', '/v2/invoice', {
    method: 'POST',
    body: {
      invoice_code: invoiceCode,
      sender_invoice_no: input.senderInvoiceNo,
      // Худалдан авагчийн мэдээллийг QPay руу явуулахгүй
      invoice_receiver_code: 'terminal',
      invoice_description: input.description,
      amount: input.amount,
      callback_url: input.callbackUrl,
    },
  })
  return {
    invoiceId: data.invoice_id,
    qrText: data.qr_text,
    qrImage: data.qr_image,
    shortUrl: data.qPay_shortUrl,
    urls: (data.urls ?? []).map(({ name, description, logo, link }) => ({
      name,
      description,
      logo,
      link,
    })),
  }
}

export async function cancelInvoice(invoiceId: string): Promise<void> {
  await qpayRequest<unknown>('invoice.cancel', `/v2/invoice/${encodeURIComponent(invoiceId)}`, {
    method: 'DELETE',
  })
}

export type QPayPaymentRow = {
  payment_id: string
  payment_status: string
  payment_amount: string | number
  payment_currency?: string
  payment_date?: string
  payment_wallet?: string
}

export type QPayPaymentCheck = {
  count: number
  paid_amount?: number
  rows: QPayPaymentRow[]
}

/** Invoice-ийн төлөлтүүд. Төлбөрийг ЗӨВХӨН үүгээр баталгаажуулна (callback-ийн body-д итгэхгүй). */
export async function checkInvoicePayment(invoiceId: string): Promise<QPayPaymentCheck> {
  return qpayRequest<QPayPaymentCheck>('payment.check', '/v2/payment/check', {
    method: 'POST',
    body: {
      object_type: 'INVOICE',
      object_id: invoiceId,
      offset: { page_number: 1, page_limit: 100 },
    },
  })
}
