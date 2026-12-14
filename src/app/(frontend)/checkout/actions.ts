'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { errorMessage, log } from '@/lib/log'
import { createOrder, type CreateOrderInput, type CreateOrderResult } from '@/lib/orders/create'
import { renewInvoice, type RenewResult } from '@/lib/orders/invoice'

const GENERIC_ERROR = 'Алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу.'

export async function placeOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult | { ok: false; kind: 'error'; message: string }> {
  try {
    const payload = await getPayload({ config })
    return await createOrder(payload, input)
  } catch (error) {
    log('error', 'checkout.placeOrder', 'захиалга үүсгэж чадсангүй', { error: errorMessage(error) })
    return { ok: false, kind: 'error', message: GENERIC_ERROR }
  }
}

export async function renewOrderInvoice(orderNumber: string): Promise<RenewResult> {
  try {
    const payload = await getPayload({ config })
    return await renewInvoice(payload, String(orderNumber))
  } catch (error) {
    log('error', 'checkout.renewInvoice', 'invoice шинэчилж чадсангүй', {
      error: errorMessage(error),
    })
    return { ok: false, message: GENERIC_ERROR }
  }
}
