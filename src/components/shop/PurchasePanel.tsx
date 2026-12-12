'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Price } from '@/components/ui/Price'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { useCart } from '@/lib/cart/context'
import { cn } from '@/lib/cn'

type PurchasePanelProps = {
  productId: number
  title: string
  price: number
  finalPrice: number
  stock: number
}

/**
 * Тоо ширхэг + "Сагсанд нэмэх" / "Шууд авах" (сагсанд нэмээд /checkout).
 * Гар утсанд эдгээр товч дэлгэцээс гарвал доод талд sticky bar гарч ирнэ.
 */
export function PurchasePanel({ productId, title, price, finalPrice, stock }: PurchasePanelProps) {
  const router = useRouter()
  const { add } = useCart()
  const soldOut = stock <= 0
  const [quantity, setQuantity] = useState(1)
  const addToCart = () => add(productId, quantity, stock)
  const buyNow = () => {
    add(productId, quantity, stock, { openDrawer: false })
    router.push('/checkout')
  }
  const actionsRef = useRef<HTMLDivElement>(null)
  const [showBar, setShowBar] = useState(false)

  useEffect(() => {
    const actions = actionsRef.current
    if (!actions) return
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting))
    observer.observe(actions)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div ref={actionsRef} className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={Math.max(1, stock)}
            disabled={soldOut}
            label={`${title} тоо ширхэг`}
          />
          {!soldOut ? (
            <p className="text-sm text-fg-muted tabular-nums">Үлдэгдэл: {stock}</p>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button size="lg" disabled={soldOut} onClick={addToCart}>
            {soldOut ? 'Дууссан' : 'Сагсанд нэмэх'}
          </Button>
          <Button size="lg" variant="secondary" disabled={soldOut} onClick={buyNow}>
            Шууд авах
          </Button>
        </div>
      </div>

      <div
        inert={!showBar}
        className={cn(
          'mobile-buy-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-gutter pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-[translate,visibility] lg:hidden',
          showBar ? 'visible translate-y-0' : 'invisible translate-y-full',
        )}
      >
        <div className="mx-auto flex max-w-page items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-fg-muted">{title}</p>
            <Price price={price} finalPrice={finalPrice} size="sm" />
          </div>
          <Button disabled={soldOut} onClick={addToCart}>
            {soldOut ? 'Дууссан' : 'Сагсанд нэмэх'}
          </Button>
        </div>
      </div>
    </>
  )
}
