import { sql, type SQLiteAdapter } from '@payloadcms/db-d1-sqlite'
import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { errorMessage, log } from '../log'
import { revalidateStorefront } from '../revalidate'

/*
 * Захиалгын бараануудын үлдэгдэл. Хасах, буцаахыг нэг атомик UPDATE-ээр хийнэ: Payload-ийн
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

async function changeStock(payload: Payload, quantities: Map<number, number>, sign: 1 | -1) {
  const ids = [...quantities.keys()]
  const cases = sql.join(
    ids.map((id) => sql`WHEN ${id} THEN ${sign * quantities.get(id)!}`),
    sql` `,
  )
  await drizzle(payload).run(sql`
    UPDATE products
    SET stock = MAX(stock + CASE id ${cases} ELSE 0 END, 0), updated_at = ${new Date().toISOString()}
    WHERE id IN (${sql.join(ids, sql`, `)})
  `)
  // Шууд SQL нь Payload hook дууддаггүй тул каталогийн үлдэгдлийг энд шинэчилнэ
  revalidateStorefront()
}

/** Admin-ий өмнөх тэмдэглэлийг дарахгүй, доор нь нэмнэ */
async function addAdminNote(payload: Payload, order: StockOrder, note: string) {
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
    const { docs: before } = await payload.find({
      collection: 'products',
      where: { id: { in: [...quantities.keys()] } },
      select: { title: true, stock: true },
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    await changeStock(payload, quantities, -1)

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
