'use server'

import { errorMessage, log } from '@/lib/log'
import { createOrder, type CreateOrderInput, type CreateOrderResult } from '@/lib/orders/create'
import { renewInvoice, type RenewResult } from '@/lib/orders/invoice'
import { loadPayload } from '@/lib/payload'
import { isRateLimited, RATE_LIMIT_MESSAGE } from '@/lib/rate-limit'

const GENERIC_ERROR = 'Алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу.'

export async function placeOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult | { ok: false; kind: 'error'; message: string }> {
  if (await isRateLimited('order')) {
    return { ok: false, kind: 'error', message: RATE_LIMIT_MESSAGE }
  }
  try {
    const payload = await loadPayload()
    return await createOrder(payload, input)
  } catch (error) {
    log('error', 'checkout.placeOrder', 'захиалга үүсгэж чадсангүй', { error: errorMessage(error) })
    return { ok: false, kind: 'error', message: GENERIC_ERROR }
  }
}

export async function renewOrderInvoice(orderNumber: string): Promise<RenewResult> {
  if (await isRateLimited('invoice')) return { ok: false, message: RATE_LIMIT_MESSAGE }
  try {
    const payload = await loadPayload()
    return await renewInvoice(payload, String(orderNumber))
  } catch (error) {
    log('error', 'checkout.renewInvoice', 'invoice шинэчилж чадсангүй', {
      error: errorMessage(error),
    })
    return { ok: false, message: GENERIC_ERROR }
  }
}
