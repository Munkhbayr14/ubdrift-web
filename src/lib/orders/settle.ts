import { sql } from '@payloadcms/db-d1-sqlite'
import { after } from 'next/server'
import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { formatMoney } from '../format'
import { log } from '../log'
import { checkInvoicePayment } from '../qpay/client'
import { sendExtraPaymentEmail, sendPaidEmails } from './emails/send'
import { summarizePayment } from './payment'
import { addAdminNote, deductStock, drizzle } from './stock'

/*
 * Төлбөрийг баталгаажуулж захиалгыг "paid" болгоно. Callback болон status endpoint хоёулаа дуудна.
 *
 * Idempotent:
 *  1. Төлбөрийг ЗӨВХӨН QPay payment/check-ээр шалгана (callback-ийн body-д итгэхгүй).
 *  2. pending_payment → paid шилжилтийг НЭГ SQL UPDATE ... WHERE status = 'pending_payment'-ээр хийнэ.
 *     Зэрэг ирсэн хүсэлтүүдээс зөвхөн нэг нь мөр өөрчилнө (D1 бичилтийг цувруулдаг).
 *  3. Зөвхөн шилжилтийг хийсэн хүсэлт үлдэгдлийг хасаж, имэйл илгээнэ → давхар callback давтахгүй.
 *  4. Цуцалсан эсвэл гараар төлөгдсөн болгосон захиалгад мөнгө орвол төлөв солихгүй, admin-д мэдэгдэнэ.
 * Payload-ийн update нь унших→бичих хоёр алхамтай тул энд шууд SQL ашигласан.
 */

/** @returns захиалгын шинэ төлөв */
export function settleOrderPayment(payload: Payload, order: Order): Promise<Order['status']> {
  const work = settle(payload, order)
  // Хэрэглэгч төлбөрийн хуудсаа хаахад Worker хүсэлтийг таслах ч paid болсны дараах
  // ажил (үлдэгдэл, имэйл) дундаа зогсох ёсгүй. Алдааг дуудсан тал барина.
  after(work.catch(() => {}))
  return work
}

async function settle(payload: Payload, order: Order): Promise<Order['status']> {
  if (!order.qpayInvoiceId) return order.status
  // QPay төлбөр нь аль хэдийн бүртгэгдсэн (давхар callback)
  if (order.status !== 'pending_payment' && order.paymentRaw) return order.status

  const check = await checkInvoicePayment(order.qpayInvoiceId)
  const { paidAmount, isPaid } = summarizePayment(check, order.total)
  const now = new Date().toISOString()
  const paymentRaw = JSON.stringify({ checkedAt: now, paidAmount, rows: check.rows })

  if (order.status !== 'pending_payment') {
    if (paidAmount > 0) await recordExtraPayment(payload, order, paidAmount, paymentRaw)
    return order.status
  }
  if (!isPaid) {
    if (paidAmount > 0) {
      log('warn', 'orders.settle', 'төлсөн дүн захиалгын дүнд хүрэхгүй', {
        orderNumber: order.orderNumber,
        paidAmount,
        total: order.total,
      })
    }
    return 'pending_payment'
  }

  const claimed = await drizzle(payload).all<{ id: number }>(sql`
    UPDATE orders
    SET status = 'paid', paid_at = ${now}, payment_raw = ${paymentRaw}, updated_at = ${now}
    WHERE id = ${order.id} AND status = 'pending_payment'
    RETURNING id
  `)
  if (claimed.length === 0) {
    // Өөр хүсэлт аль хэдийн paid болгосон, эсвэл admin яг энэ зуур цуцалсан
    const current = await payload.findByID({
      collection: 'orders',
      id: order.id,
      depth: 0,
      overrideAccess: true,
    })
    if (!current.paymentRaw) await recordExtraPayment(payload, current, paidAmount, paymentRaw)
    return current.status
  }

  log('info', 'orders.settle', 'захиалга төлөгдлөө', { orderNumber: order.orderNumber, paidAmount })
  const paidOrder = await payload.findByID({
    collection: 'orders',
    id: order.id,
    depth: 0,
    overrideAccess: true,
  })
  await completePayment(payload, paidOrder)
  return 'paid'
}

/**
 * Хүлээгээгүй QPay төлбөр: захиалгыг цуцалсан, эсвэл бэлнээр авсан гэж тэмдэглэсний дараа орсон.
 * Мөнгийг буцаах эсэхийг admin шийднэ. `payment_raw IS NULL` нөхцөл давхар мэдэгдэхээс сэргийлнэ.
 */
async function recordExtraPayment(
  payload: Payload,
  order: Order,
  paidAmount: number,
  paymentRaw: string,
): Promise<void> {
  const claimed = await drizzle(payload).all<{ id: number }>(sql`
    UPDATE orders
    SET payment_raw = ${paymentRaw}, updated_at = ${new Date().toISOString()}
    WHERE id = ${order.id} AND status <> 'pending_payment' AND payment_raw IS NULL
    RETURNING id
  `)
  if (claimed.length === 0) return

  log('error', 'orders.settle', 'хүлээгээгүй төлбөр орлоо', {
    orderNumber: order.orderNumber,
    status: order.status,
    paidAmount,
  })
  await Promise.all([
    addAdminNote(
      payload,
      order,
      order.status === 'cancelled'
        ? `Цуцалсан захиалгад QPay-ээр ${formatMoney(paidAmount)} орсон. Захиалагчид буцаана уу.`
        : `Гараар төлөгдсөн болгосны дараа QPay-ээр ${formatMoney(paidAmount)} орсон. Давхар төлсөн эсэхийг шалгана уу.`,
    ),
    sendExtraPaymentEmail(payload, order, paidAmount),
  ])
}

/** paid болсны дараа нэг л удаа: үлдэгдэл хасах, имэйл. Аль нь ч алдаа шидэхгүй (log-д бичнэ). */
export async function completePayment(payload: Payload, order: Order): Promise<void> {
  await Promise.all([deductStock(payload, order), sendPaidEmails(payload, order)])
}
