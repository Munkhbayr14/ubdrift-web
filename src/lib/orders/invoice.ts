import { sql } from '@payloadcms/db-d1-sqlite'
import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { buildCallbackUrl } from '../qpay/callback'
import { cancelInvoice, createInvoice, type QPayDeeplink } from '../qpay/client'
import { DEFAULT_SHOP_NAME } from '../shop-name'
import { findOrderByNumber } from './find'
import { settleOrderPayment } from './settle'
import { drizzle } from './stock'

/** QPay invoice өөрөө хугацаагүй тул төлбөрийн хуудсанд бид өөрсдөө 30 минут гэж үзнэ */
export const INVOICE_TTL_MS = 30 * 60 * 1000

/** orders.qpayInvoice JSON талбарт хадгалах хэлбэр */
export type StoredInvoice = {
  qrImage: string
  qrText: string
  shortUrl: string
  urls: QPayDeeplink[]
  issuedAt: string
  expiresAt: string
}

export function readStoredInvoice(order: Pick<Order, 'qpayInvoice'>): StoredInvoice | null {
  const value = order.qpayInvoice as Partial<StoredInvoice> | null | undefined
  if (!value || typeof value !== 'object' || typeof value.qrImage !== 'string') return null
  if (typeof value.expiresAt !== 'string' || !Array.isArray(value.urls)) return null
  return value as StoredInvoice
}

export function isInvoiceExpired(invoice: StoredInvoice, now = Date.now()): boolean {
  return new Date(invoice.expiresAt).getTime() <= now
}

/**
 * QPay-д invoice үүсгээд захиалгад хадгална. sender_invoice_no = захиалгын дугаар.
 * Энэ зуур өөр цонх invoice үүсгэсэн эсвэл admin захиалгыг цуцалсан бол шинийг нь хаана: захиалга
 * зөвхөн НЭГ invoice-ийг мэддэг тул нөгөөгөөр нь төлсөн мөнгө олдохгүй болно.
 */
export async function issueInvoice(
  payload: Payload,
  order: Pick<Order, 'id' | 'orderNumber' | 'total' | 'qpayInvoiceId'>,
): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const invoice = await createInvoice({
    senderInvoiceNo: order.orderNumber,
    amount: order.total,
    description: `${settings.shopName || DEFAULT_SHOP_NAME} ${order.orderNumber}`,
    callbackUrl: await buildCallbackUrl(order.orderNumber),
  })

  const now = Date.now()
  const stored: StoredInvoice = {
    qrImage: invoice.qrImage,
    qrText: invoice.qrText,
    shortUrl: invoice.shortUrl,
    urls: invoice.urls,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + INVOICE_TTL_MS).toISOString(),
  }
  const saved = await drizzle(payload).all<{ id: number }>(sql`
    UPDATE orders
    SET qpay_invoice_id = ${invoice.invoiceId}, qpay_invoice = ${JSON.stringify(stored)},
      updated_at = ${stored.issuedAt}
    WHERE id = ${order.id} AND status = 'pending_payment'
      AND qpay_invoice_id IS ${order.qpayInvoiceId ?? null}
    RETURNING id
  `)
  if (saved.length === 0) await cancelInvoice(invoice.invoiceId)
}

export type RenewResult = { ok: true; status: Order['status'] } | { ok: false; message: string }

/**
 * "Дахин үүсгэх": хугацаа дууссан (эсвэл үүсээгүй) invoice-ийг шинэчилнэ.
 * Хуучин invoice-д төлбөр орсон эсэхийг эхлээд шалгаж, дараа нь цуцална. Цуцалж чадахгүй бол
 * шинийг үүсгэхгүй: эс бөгөөс хуучин QR-аар төлсөн мөнгө аль ч захиалгатай холбогдохгүй болно.
 */
export async function renewInvoice(payload: Payload, orderNumber: string): Promise<RenewResult> {
  const order = await findOrderByNumber(payload, orderNumber)
  if (!order) return { ok: false, message: 'Захиалга олдсонгүй.' }
  if (order.status !== 'pending_payment') return { ok: true, status: order.status }

  const current = readStoredInvoice(order)
  if (current && order.qpayInvoiceId && !isInvoiceExpired(current)) {
    return { ok: true, status: order.status }
  }

  if (order.qpayInvoiceId) {
    const status = await settleOrderPayment(payload, order)
    if (status !== 'pending_payment') return { ok: true, status }
    await cancelInvoice(order.qpayInvoiceId)
  }

  // Захиалга үүссэнээс хойш бараа дууссан байж болно
  const ids = order.items.map((item) => item.productId)
  const { docs: products } = await payload.find({
    collection: 'products',
    where: { and: [{ id: { in: ids } }, { status: { equals: 'published' } }] },
    select: { stock: true },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const outOfStock = order.items.filter((item) => {
    const product = products.find((p) => p.id === item.productId)
    return !product || product.stock < item.qty
  })
  if (outOfStock.length > 0) {
    return {
      ok: false,
      message: `${outOfStock.map((item) => `“${item.title}”`).join(', ')} үлдэгдэл хүрэлцэхгүй болсон тул шинэ захиалга хийнэ үү.`,
    }
  }

  await issueInvoice(payload, order)
  return { ok: true, status: 'pending_payment' }
}
