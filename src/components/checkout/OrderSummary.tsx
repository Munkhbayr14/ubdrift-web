'use client'

import Image from 'next/image'
import Link from 'next/link'

import { Skeleton } from '@/components/ui/Skeleton'
import { useCart } from '@/lib/cart/context'
import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'
import { calculateOrderTotal, type DeliveryFee } from '@/lib/pricing'

/** Захиалгын хураангуй: мөрүүд, хямдрал, хүргэлт, нийт. Бараа, үнэ серверийн quote-оос. */
export function OrderSummary({ delivery }: { delivery: DeliveryFee | null }) {
  const { quote, quoteFresh, warnings } = useCart()

  if (!quote) {
    return (
      <div className="flex flex-col gap-3" aria-hidden="true">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-6 w-1/2" />
      </div>
    )
  }

  const lines = quote.lines.filter((line) => line.available)

  return (
    <div
      aria-busy={!quoteFresh || undefined}
      className={cn('flex flex-col gap-5 transition-opacity', !quoteFresh && 'opacity-60')}
    >
      <ul className="flex flex-col gap-3">
        {lines.map((line) => (
          <li key={line.productId} className="flex items-center gap-3 text-sm">
            <span className="size-14 shrink-0 overflow-hidden rounded-md bg-surface-2">
              {line.image ? (
                <Image
                  src={line.image.url}
                  alt=""
                  width={line.image.width}
                  height={line.image.height}
                  sizes="3.5rem"
                  className="size-full object-cover"
                />
              ) : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 font-semibold">{line.title}</span>
              <span className="text-fg-muted tabular-nums">
                {line.qty} × {formatMoney(line.unitFinalPrice)}
              </span>
            </span>
            <span className="font-semibold tabular-nums">{formatMoney(line.lineTotal)}</span>
          </li>
        ))}
      </ul>

      {warnings.length > 0 ? (
        <ul role="alert" className="flex flex-col gap-1 text-sm font-medium text-sale-ink">
          {warnings.map((warning) => (
            <li key={`${warning.productId}:${warning.kind}`}>{warning.message}</li>
          ))}
        </ul>
      ) : null}

      <Link
        href="/cart"
        className="self-start text-sm font-semibold text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
      >
        Сагсаа засах
      </Link>

      <dl className="flex flex-col gap-2 border-t border-line pt-5 text-sm">
        {quote.discountTotal > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">Хэмнэлт</dt>
            <dd className="font-semibold text-sale-ink tabular-nums">
              −{formatMoney(quote.discountTotal)}
            </dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">Барааны дүн</dt>
          <dd className="font-semibold tabular-nums">{formatMoney(quote.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">Хүргэлт</dt>
          <dd className="font-semibold tabular-nums">
            {!delivery ? 'Сонгоогүй' : delivery.fee > 0 ? formatMoney(delivery.fee) : 'Үнэгүй'}
          </dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-line pt-4">
          <dt className="text-base font-semibold">Нийт</dt>
          <dd className="font-display text-xl font-semibold tabular-nums">
            {formatMoney(calculateOrderTotal(quote.subtotal, delivery?.fee ?? 0))}
          </dd>
        </div>
      </dl>
    </div>
  )
}
