import { ValidationError, type Payload } from 'payload'

import type { Order } from '@/payload-types'

import { loadCartQuote } from '../cart/load-quote'
import { parseQuoteRequest } from '../cart/quote'
import { validateCheckout, type CheckoutErrors } from '../checkout/schema'
import { calculateOrderTotal, resolveDeliveryFee } from '../pricing'
import { issueInvoice } from './invoice'
import { generateOrderNumber } from './number'

/*
 * Захиалга үүсгэх (server). Клиентээс ирсэн үнэд итгэхгүй:
 * сагсыг дахин quote хийж, үлдэгдэл шалгаж, хүргэлт + нийт дүнг серверт тооцно.
 * `expectedTotal` нь зөвхөн "хэрэглэгчийн харсан дүн өөрчлөгдсөн үү" гэдгийг шалгахад.
 */

export type CreateOrderInput = {
  customer: unknown
  items: unknown
  expectedTotal: unknown
}

export type CreateOrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; kind: 'invalid'; errors: CheckoutErrors }
  | { ok: false; kind: 'cart'; message: string }
  | { ok: false; kind: 'total_changed'; total: number }

const ORDER_NUMBER_ATTEMPTS = 3

function isOrderNumberConflict(error: unknown): boolean {
  return (
    error instanceof ValidationError &&
    error.data.errors.some((fieldError) => fieldError.path === 'orderNumber')
  )
}

export async function createOrder(
  payload: Payload,
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  const checkout = validateCheckout(input.customer)
  if (!checkout.ok) return { ok: false, kind: 'invalid', errors: checkout.errors }
  const customer = checkout.data

  const parsed = parseQuoteRequest({ items: input.items })
  if (!parsed.ok || parsed.items.length === 0) {
    return { ok: false, kind: 'cart', message: 'Сагс хоосон байна.' }
  }

  const { quote, settings } = await loadCartQuote(payload, parsed.items)
  const blocking = quote.warnings.filter((warning) => warning.kind !== 'price_changed')
  if (blocking.length > 0 || quote.itemCount === 0) {
    return {
      ok: false,
      kind: 'cart',
      message:
        blocking.map((warning) => warning.message).join(' ') ||
        'Сагсанд худалдан авах боломжтой бараа алга.',
    }
  }

  const delivery = resolveDeliveryFee(
    settings.delivery,
    customer.deliveryMethod,
    customer.district,
    quote.subtotal,
  )
  if (!delivery) {
    return {
      ok: false,
      kind: 'invalid',
      errors: { district: 'Энэ дүүрэгт одоогоор хүргэлт хийхгүй байна' },
    }
  }

  const total = calculateOrderTotal(quote.subtotal, delivery.fee)
  if (input.expectedTotal !== total) return { ok: false, kind: 'total_changed', total }

  const data = {
    status: 'pending_payment' as const,
    items: quote.lines
      .filter((line) => line.available)
      .map((line) => ({
        productId: line.productId,
        title: line.title ?? '',
        scale: line.scale,
        unitPrice: line.unitPrice,
        discountedUnitPrice: line.unitFinalPrice,
        qty: line.qty,
        image: line.image?.url ?? null,
      })),
    subtotal: quote.subtotal,
    discountTotal: quote.discountTotal,
    deliveryFee: delivery.fee,
    total,
    customer: {
      name: customer.name,
      phone: customer.phone,
      district: customer.district,
      address: customer.address,
      note: customer.note,
    },
    deliveryMethod: customer.deliveryMethod,
  }

  let order: Order | null = null
  for (let attempt = 1; !order; attempt++) {
    try {
      order = await payload.create({
        collection: 'orders',
        data: { ...data, orderNumber: generateOrderNumber() },
        overrideAccess: true,
      })
    } catch (error) {
      // Санамсаргүй дугаар давхцсан (маш ховор): шинэ дугаараар дахин
      if (!isOrderNumberConflict(error) || attempt >= ORDER_NUMBER_ATTEMPTS) throw error
    }
  }

  try {
    await issueInvoice(payload, order)
  } catch (error) {
    // Захиалга үүссэн; төлбөрийн хуудас "Дахин үүсгэх"-ээр invoice-ийг дахин оролдоно
    console.error(
      JSON.stringify({
        level: 'error',
        scope: 'orders.create',
        msg: 'invoice үүсгэж чадсангүй',
        orderNumber: order.orderNumber,
        error: (error as Error).message,
      }),
    )
  }

  return { ok: true, orderNumber: order.orderNumber }
}
