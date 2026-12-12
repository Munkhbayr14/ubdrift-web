'use client'

import { Button } from '@/components/ui/Button'
import { useCart } from '@/lib/cart/context'

type AddToCartButtonProps = {
  productId: number
  stock: number
  className?: string
}

/** Картын "Сагсанд нэмэх": 1 ширхэг нэмээд drawer нээнэ. */
export function AddToCartButton({ productId, stock, className }: AddToCartButtonProps) {
  const { add } = useCart()
  const soldOut = stock <= 0

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={soldOut}
      onClick={() => add(productId, 1, stock)}
      className={className}
    >
      {soldOut ? 'Дууссан' : 'Сагсанд нэмэх'}
    </Button>
  )
}
