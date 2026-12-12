import config from '@payload-config'
import { getPayload } from 'payload'

import { findOrderByNumber } from '@/lib/orders/find'
import { isInvoiceExpired, readStoredInvoice } from '@/lib/orders/invoice'
import { settleOrderPayment } from '@/lib/orders/settle'

/** Нэг захиалгад QPay payment/check-ийг хэр олон дуудахыг хязгаарлана (isolate тус бүрт) */
const CHECK_INTERVAL_MS = 10_000
const lastChecked = new Map<string, number>()

export type OrderStatusResponse = {
  status: 'pending_payment' | 'paid' | 'preparing' | 'shipped' | 'delivered' | 'cancelled'
  /** Төлбөрийн хуудсанд: QR хүчинтэй эсэх */
  invoice: 'active' | 'expired' | 'missing'
}

/**
 * GET /api/orders/RC-.../status — төлбөрийн хуудасны polling.
 * Зөвхөн төлөв буцаана (хувийн мэдээлэлгүй). Callback ирээгүй тохиолдолд энд мөн payment/check хийнэ.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await params
  const payload = await getPayload({ config })
  const order = await findOrderByNumber(payload, orderNumber)
  if (!order) return Response.json({ error: 'not_found' }, { status: 404 })

  let status = order.status
  const now = Date.now()
  if (status === 'pending_payment' && order.qpayInvoiceId) {
    const previous = lastChecked.get(orderNumber) ?? 0
    if (now - previous >= CHECK_INTERVAL_MS) {
      lastChecked.set(orderNumber, now)
      try {
        status = await settleOrderPayment(payload, order)
      } catch {
        // QPay түр алдаа: client.ts log-д бичсэн, дараагийн polling дахин оролдоно
      }
    }
  }
  if (status !== 'pending_payment') lastChecked.delete(orderNumber)

  const invoice = readStoredInvoice(order)
  const body: OrderStatusResponse = {
    status,
    invoice: !invoice || !order.qpayInvoiceId ? 'missing' : isInvoiceExpired(invoice, now) ? 'expired' : 'active',
  }
  return Response.json(body, { headers: { 'Cache-Control': 'no-store' } })
}
