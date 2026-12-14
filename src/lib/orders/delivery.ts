import type { Order } from '@/payload-types'

import { UB_DISTRICTS } from '../districts'
import { DELIVERY_METHODS } from '../pricing'

export function deliveryMethodLabel(method: Order['deliveryMethod']): string {
  return DELIVERY_METHODS.find((option) => option.value === method)!.label
}

/** "Баянгол дүүрэг, 3-р хороо…". Очиж авах захиалгад null. */
export function formatOrderAddress(customer: Order['customer']): string | null {
  const district = UB_DISTRICTS.find((option) => option.value === customer.district)
  return (
    [district ? `${district.label} дүүрэг` : null, customer.address].filter(Boolean).join(', ') ||
    null
  )
}
