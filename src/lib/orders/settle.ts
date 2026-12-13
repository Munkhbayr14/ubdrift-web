import { sql, type SQLiteAdapter } from '@payloadcms/db-d1-sqlite'
import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { checkInvoicePayment } from '../qpay/client'
import { revalidateStorefront } from '../revalidate'
import { summarizePayment } from './payment'

/*
 * Төлбөрийг баталгаажуулж захиалгыг "paid" болгоно. Callback болон status endpoint хоёулаа дуудна.
 *
 * Idempotent:
 *  1. Төлбөрийг ЗӨВХӨН QPay payment/check-ээр шалгана (callback-ийн body-д итгэхгүй).
 *  2. pending_payment → paid шилжилтийг НЭГ SQL UPDATE ... WHERE status = 'pending_payment'-ээр хийнэ.
 *     Зэрэг ирсэн хүсэлтүүдээс зөвхөн нэг нь мөр өөрчилнө (D1 бичилтийг цувруулдаг).
 *  3. Зөвхөн шилжилтийг хийсэн хүсэлт үлдэгдлийг хасна → давхар callback үлдэгдлийг давхар хасахгүй.
 * Payload-ийн update нь унших→бичих хоёр алхамтай тул энд шууд SQL ашигласан.
 */

type SettleOrder = Pick<
  Order,
  'id' | 'orderNumber' | 'status' | 'total' | 'qpayInvoiceId' | 'items'
>

function drizzle(payload: Payload) {
  return (payload.db as unknown as SQLiteAdapter).drizzle
}

function log(level: 'info' | 'warn' | 'error', msg: string, data: Record<string, unknown>) {
  const line = JSON.stringify({ level, scope: 'orders.settle', msg, ...data })
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

/** @returns захиалгын шинэ төлөв */
export async function settleOrderPayment(
  payload: Payload,
  order: SettleOrder,
): Promise<Order['status']> {
  if (order.status !== 'pending_payment' || !order.qpayInvoiceId) return order.status

  const check = await checkInvoicePayment(order.qpayInvoiceId)
  const { paidAmount, isPaid } = summarizePayment(check, order.total)
  if (!isPaid) {
    if (paidAmount > 0) {
      log('warn', 'төлсөн дүн захиалгын дүнд хүрэхгүй', {
        orderNumber: order.orderNumber,
        paidAmount,
        total: order.total,
      })
    }
    return 'pending_payment'
  }

  const now = new Date().toISOString()
  const paymentRaw = JSON.stringify({ checkedAt: now, paidAmount, rows: check.rows })
  const db = drizzle(payload)

  const claimed = await db.all<{ id: number }>(sql`
    UPDATE orders
    SET status = 'paid', paid_at = ${now}, payment_raw = ${paymentRaw}, updated_at = ${now}
    WHERE id = ${order.id} AND status = 'pending_payment'
    RETURNING id
  `)
  // Өөр хүсэлт (давхар callback, status шалгалт) аль хэдийн paid болгосон
  if (claimed.length === 0) return 'paid'

  log('info', 'захиалга төлөгдлөө', { orderNumber: order.orderNumber, paidAmount })
  await deductStock(payload, order, now)
  return 'paid'
}

/** Захиалгын бараануудын үлдэгдлийг нэг атомик UPDATE-ээр хасна (0-ээс доош оруулахгүй). */
async function deductStock(payload: Payload, order: SettleOrder, now: string) {
  const qtyByProduct = new Map<number, number>()
  for (const item of order.items) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.qty)
  }
  const ids = [...qtyByProduct.keys()]
  if (ids.length === 0) return

  try {
    // Хүрэлцээгүй барааг admin-д мэдэгдэхийн тулд өмнөх үлдэгдлийг уншина (зөвхөн мэдээлэл)
    const { docs: before } = await payload.find({
      collection: 'products',
      where: { id: { in: ids } },
      select: { title: true, stock: true },
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })

    const cases = sql.join(
      ids.map((id) => sql`WHEN ${id} THEN ${qtyByProduct.get(id)}`),
      sql` `,
    )
    await drizzle(payload).run(sql`
      UPDATE products
      SET stock = MAX(stock - CASE id ${cases} ELSE 0 END, 0), updated_at = ${now}
      WHERE id IN (${sql.join(ids, sql`, `)})
    `)
    // Шууд SQL нь Payload hook дууддаггүй тул каталогийн үлдэгдлийг энд шинэчилнэ
    revalidateStorefront()

    const shortages = before
      .filter((product) => product.stock < (qtyByProduct.get(product.id) ?? 0))
      .map(
        (product) =>
          `${product.title} (үлдэгдэл ${product.stock}, захиалсан ${qtyByProduct.get(product.id)})`,
      )
    if (shortages.length > 0) {
      log('warn', 'төлбөр орох үед үлдэгдэл хүрэлцээгүй', {
        orderNumber: order.orderNumber,
        shortages,
      })
      await payload.update({
        collection: 'orders',
        id: order.id,
        data: { adminNote: `Төлбөр орох үед үлдэгдэл хүрэлцээгүй: ${shortages.join('; ')}` },
        overrideAccess: true,
      })
    }
  } catch (error) {
    // Захиалга paid болсон тул алдааг шидэхгүй; admin гараар засна
    log('error', 'үлдэгдэл хасаж чадсангүй', {
      orderNumber: order.orderNumber,
      error: (error as Error).message,
    })
  }
}
