import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type Payload,
} from 'payload'

import { completePayment, settleOrderPayment } from '@/lib/orders/settle'
import { orderStatusLabel, statusChangeError } from '@/lib/orders/status'
import { restoreStock } from '@/lib/orders/stock'
import { cancelInvoice, QPayError } from '@/lib/qpay/client'
import type { Order } from '@/payload-types'

/*
 * Admin төлөв солиход ажиллана. QPay-ээр төлөгдсөн захиалга энд ирэхгүй: settle.ts шууд SQL-ээр
 * төлөв сольдог тул үлдэгдэл давхар хасагдах, имэйл давхар явах боломжгүй.
 */

function reject(message: string): never {
  throw new APIError(message, 400, null, true)
}

/** QPay дээр аль хэдийн байхгүй/цуцлагдсан invoice (жишээ нь sandbox-ын хуучин захиалга) */
function isInvoiceGone(error: unknown): boolean {
  return (
    error instanceof QPayError &&
    (error.status === 404 || /NOT_?FOUND|CANCEL/.test(error.code ?? ''))
  )
}

/**
 * Төлбөр хүлээж буй захиалгыг цуцлах, төлөгдсөн болгох, устгахын өмнө QPay invoice-ийг хаана:
 * эс бөгөөс захиалагч хуучин QR-аар (дахин) төлж болно.
 */
async function closeInvoice(payload: Payload, order: Order) {
  if (!order.qpayInvoiceId) return
  let status: Order['status'] = 'pending_payment'
  try {
    status = await settleOrderPayment(payload, order)
    if (status === 'pending_payment') await cancelInvoice(order.qpayInvoiceId)
  } catch (error) {
    if (!isInvoiceGone(error)) {
      reject('QPay-тэй холбогдож төлбөрийг шалгаж чадсангүй. Түр хүлээгээд дахин оролдоно уу.')
    }
  }
  if (status !== 'pending_payment') {
    reject('Энэ захиалгын QPay төлбөр дөнгөж сая орсон байна. Хуудсаа дахин ачаална уу.')
  }
}

export const guardStatusChange: CollectionBeforeChangeHook<Order> = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update' || !originalDoc || !data.status) return data
  const from = originalDoc.status
  const to = data.status
  if (from === to) return data

  const error = statusChangeError(from, to)
  if (error) reject(error)

  if (from === 'pending_payment') await closeInvoice(req.payload, originalDoc)
  return to === 'paid' && !originalDoc.paidAt ? { ...data, paidAt: new Date().toISOString() } : data
}

export const applyStatusChange: CollectionAfterChangeHook<Order> = async ({
  doc,
  operation,
  previousDoc,
  req,
}) => {
  if (operation !== 'update' || doc.status === previousDoc.status) return doc

  if (previousDoc.status === 'pending_payment' && doc.status === 'paid') {
    await completePayment(req.payload, doc)
  } else if (doc.status === 'cancelled' && doc.restock === 'yes') {
    await restoreStock(req.payload, doc)
  } else {
    return doc
  }

  // Үлдэгдлийн анхааруулга тэмдэглэлд нэмэгдсэн байж болно: admin-ий form шинэ утгыг авна
  const { adminNote } = await req.payload.findByID({
    collection: 'orders',
    id: doc.id,
    select: { adminNote: true },
    depth: 0,
    req,
  })
  return { ...doc, adminNote }
}

/** Мөнгө нь орсон, хүргээгүй захиалга алга болохоос, устгасан захиалгад төлбөр орохоос сэргийлнэ. */
export const guardOrderDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const order = await req.payload.findByID({ collection: 'orders', id, depth: 0, req })
  if (order.status === 'pending_payment') await closeInvoice(req.payload, order)
  else if (order.status !== 'delivered' && order.status !== 'cancelled') {
    reject(
      `${order.orderNumber} захиалга “${orderStatusLabel(order.status)}” төлөвтэй тул устгах боломжгүй. Эхлээд хүргэж дуусгана эсвэл цуцална уу.`,
    )
  }
}
