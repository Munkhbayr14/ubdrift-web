import { sql, type SQLiteAdapter } from '@payloadcms/db-d1-sqlite'
import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { errorMessage, log } from '../log'
import { revalidateStorefront } from '../revalidate'

/*
 * Захиалгын бараануудын үлдэгдэл. Хасах, буцаахыг атомик UPDATE-ээр хийнэ: Payload-ийн
 * update нь унших→бичих хоёр алхамтай тул зэрэг орсон захиалгууд бие биеэ дарж болзошгүй.
 */

type StockOrder = Pick<Order, 'id' | 'orderNumber' | 'items'>

export function drizzle(payload: Payload) {
  return (payload.db as unknown as SQLiteAdapter).drizzle
}

function quantityByProduct(order: StockOrder): Map<number, number> {
  const quantities = new Map<number, number>()
  for (const item of order.items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.qty)
  }
  return quantities
}

type StockRow = { id: number; title: string; stock: number }

/** @returns бараанууд өөрчлөхийн ӨМНӨХ үлдэгдэлтэйгээ */
async function changeStock(
  payload: Payload,
  quantities: Map<number, number>,
  sign: 1 | -1,
): Promise<StockRow[]> {
  const d1 = (payload.db as unknown as { client: D1Database }).client
  const ids = [...quantities.keys()]
  const now = new Date().toISOString()
  // batch = нэг transaction: сүүлчийн барааг зэрэг авсан хоёр захиалгын хоёр дахь нь 0-ийг харна.
  // Drizzle-ийн batch нь D1 дээр параметртэй түүхий SQL-ийг дэмждэггүй тул D1-ийг шууд дуудна.
  const [before] = await d1.batch<StockRow>([
    d1
      .prepare(
        `SELECT id, title, stock FROM products WHERE id IN (${ids.map(() => '?').join(', ')})`,
      )
      .bind(...ids),
    ...ids.map((id) =>
      d1
        .prepare('UPDATE products SET stock = MAX(stock + ?, 0), updated_at = ? WHERE id = ?')
        .bind(sign * quantities.get(id)!, now, id),
    ),
  ])
  // Шууд SQL нь Payload hook дууддаггүй тул каталогийн үлдэгдлийг энд шинэчилнэ
  revalidateStorefront()
  return before.results
}

/** Admin-ий өмнөх тэмдэглэлийг дарахгүй, доор нь нэмнэ */
export async function addAdminNote(payload: Payload, order: Pick<Order, 'id'>, note: string) {
  await drizzle(payload).run(sql`
    UPDATE orders
    SET admin_note = CASE
      WHEN admin_note IS NULL OR admin_note = '' THEN ${note}
      ELSE admin_note || ${'\n' + note}
    END
    WHERE id = ${order.id}
  `)
}

/** Төлбөр орсны дараа. Захиалга аль хэдийн paid тул алдаа шидэхгүй, admin-д тэмдэглэл үлдээнэ. */
export async function deductStock(payload: Payload, order: StockOrder): Promise<void> {
  const quantities = quantityByProduct(order)
  try {
    const before = await changeStock(payload, quantities, -1)

    const shortages = before
      .filter((product) => product.stock < quantities.get(product.id)!)
      .map(
        (product) =>
          `${product.title} (үлдэгдэл ${product.stock}, захиалсан ${quantities.get(product.id)})`,
      )
    if (shortages.length > 0) {
      log('warn', 'orders.stock', 'төлбөр орох үед үлдэгдэл хүрэлцээгүй', {
        orderNumber: order.orderNumber,
        shortages,
      })
      await addAdminNote(
        payload,
        order,
        `Төлбөр орох үед үлдэгдэл хүрэлцээгүй: ${shortages.join('; ')}`,
      )
    }
  } catch (error) {
    log('error', 'orders.stock', 'үлдэгдэл хасаж чадсангүй', {
      orderNumber: order.orderNumber,
      error: errorMessage(error),
    })
    await addAdminNote(
      payload,
      order,
      'Үлдэгдлийг хасаж чадсангүй. Машинуудын үлдэгдлийг гараар засна уу.',
    ).catch(() => {})
  }
}

/** Төлөгдсөн захиалгыг цуцлахад admin "буцаана" гэж сонгосон үед. */
export async function restoreStock(payload: Payload, order: StockOrder): Promise<void> {
  try {
    await changeStock(payload, quantityByProduct(order), 1)
    log('info', 'orders.stock', 'цуцалсан захиалгын үлдэгдлийг буцаалаа', {
      orderNumber: order.orderNumber,
    })
  } catch (error) {
    log('error', 'orders.stock', 'үлдэгдэл буцааж чадсангүй', {
      orderNumber: order.orderNumber,
      error: errorMessage(error),
    })
    await addAdminNote(
      payload,
      order,
      'Үлдэгдлийг буцааж чадсангүй. Машинуудын үлдэгдлийг гараар засна уу.',
    )
  }
}
