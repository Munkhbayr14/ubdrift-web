import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'

type PriceSize = 'sm' | 'md' | 'lg'

const sizeClasses: Record<PriceSize, { final: string; original: string }> = {
  sm: { final: 'text-base', original: 'text-sm' },
  md: { final: 'text-lg', original: 'text-sm' },
  lg: { final: 'text-2xl sm:text-3xl', original: 'text-base' },
}

type PriceProps = {
  /** Үндсэн үнэ (MNT, бүхэл) */
  price: number
  /** Хямдралын дараах үнэ. price-аас бага үед л хямдралтай гэж харуулна. */
  finalPrice?: number
  size?: PriceSize
  className?: string
}

/** Зөвхөн харуулна; үнэ, хямдралын тооцоог lib/pricing.ts хийнэ. */
export function Price({ price, finalPrice, size = 'md', className }: PriceProps) {
  const classes = sizeClasses[size]
  const isDiscounted = finalPrice !== undefined && finalPrice < price

  if (!isDiscounted) {
    return (
      <p className={cn('font-bold tabular-nums', classes.final, className)}>{formatMoney(price)}</p>
    )
  }

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2 tabular-nums', className)}>
      <span className="sr-only">Хямдралтай үнэ:</span>
      <span className={cn('font-bold text-sale-ink', classes.final)}>
        {formatMoney(finalPrice)}
      </span>
      <span className="sr-only">, хуучин үнэ:</span>
      <s className={cn('text-fg-muted', classes.original)}>{formatMoney(price)}</s>
    </p>
  )
}
