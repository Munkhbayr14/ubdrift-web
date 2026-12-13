'use client'

import { useEffect } from 'react'

import { useCart } from '@/lib/cart/context'
import { consumePendingOrder } from '@/lib/checkout/pending-order'

/** Төлбөр амжилттай болсон захиалгын сагсыг нэг удаа хоосолно (юу ч харуулахгүй). */
export function ClearPaidCart({ orderNumber }: { orderNumber: string }) {
  const { hydrated, clear } = useCart()

  useEffect(() => {
    // localStorage-ээс сагс уншигдахаас өмнө хоосолбол буцаад сэргэнэ
    if (hydrated && consumePendingOrder(orderNumber)) clear()
  }, [hydrated, clear, orderNumber])

  return null
}
