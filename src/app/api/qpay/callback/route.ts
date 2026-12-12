import config from '@payload-config'
import { getPayload } from 'payload'

import { findOrderByNumber } from '@/lib/orders/find'
import { isOrderNumber } from '@/lib/orders/number'
import { settleOrderPayment } from '@/lib/orders/settle'
import { verifyCallbackToken } from '@/lib/qpay/callback'

/**
 * QPay callback: /api/qpay/callback?order=RC-...&token=<HMAC>
 * Body-д итгэхгүй: token шалгаад, төлбөрийг payment/check-ээр баталгаажуулна (settle.ts).
 * Давхар ирсэн ч idempotent. QPay GET эсвэл POST-оор дуудаж болох тул хоёуланг хүлээн авна.
 */
async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const orderNumber = url.searchParams.get('order') ?? ''
  const token = url.searchParams.get('token')

  if (!isOrderNumber(orderNumber) || !(await verifyCallbackToken(orderNumber, token))) {
    console.warn(JSON.stringify({ level: 'warn', scope: 'qpay.callback', msg: 'буруу token' }))
    return new Response('Unauthorized', { status: 401 })
  }

  const payload = await getPayload({ config })
  const order = await findOrderByNumber(payload, orderNumber)
  if (!order) return new Response('Not found', { status: 404 })

  try {
    const status = await settleOrderPayment(payload, order)
    console.log(
      JSON.stringify({ level: 'info', scope: 'qpay.callback', orderNumber, status }),
    )
  } catch (error) {
    // QPay дахин дуудах боломжтой байхаар 5xx буцаана
    console.error(
      JSON.stringify({
        level: 'error',
        scope: 'qpay.callback',
        orderNumber,
        error: (error as Error).message,
      }),
    )
    return new Response('Error', { status: 502 })
  }
  return new Response('SUCCESS', { status: 200 })
}

export const GET = handle
export const POST = handle
