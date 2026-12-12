import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { isOrderNumber } from './number'

/** Захиалгыг дугаараар (server, overrideAccess). Формат буруу бол DB асуухгүй. */
export async function findOrderByNumber(
  payload: Payload,
  orderNumber: string,
): Promise<Order | null> {
  if (!isOrderNumber(orderNumber)) return null
  const { docs } = await payload.find({
    collection: 'orders',
    where: { orderNumber: { equals: orderNumber } },
    limit: 1,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  return docs[0] ?? null
}
