'use client'

import Link from 'next/link'

import { Button, buttonClasses } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCart } from '@/lib/cart/context'
import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'

type CartSummaryProps = {
  variant: 'drawer' | 'page'
  /** Холбоос дээр дарахад (drawer хаах) */
  onNavigate?: () => void
}

/** Дэд дүн, хэмнэлт, "Захиалах". Бүх дүн серверийн quote-оос. */
export function CartSummary({ variant, onNavigate }: CartSummaryProps) {
  const { quote, quoteFresh, quoteStatus, refreshQuote } = useCart()
  const canCheckout = quoteFresh && quote !== null && quote.itemCount > 0

  if (quoteStatus === 'error') {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <p role="alert" className="font-medium text-sale-ink">
          Үнийн мэдээллийг ачаалж чадсангүй.
        </p>
        <Button variant="secondary" onClick={refreshQuote}>
          Дахин оролдох
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {quote ? (
        <dl
          aria-busy={!quoteFresh || undefined}
          className={cn(
            'flex flex-col gap-2 text-sm transition-opacity',
            !quoteFresh && 'opacity-60',
          )}
        >
          {quote.discountTotal > 0 ? (
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Хэмнэлт</dt>
              <dd className="font-semibold text-sale-ink tabular-nums">
                −{formatMoney(quote.discountTotal)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-semibold">Дэд дүн</dt>
            <dd className="font-display text-xl font-semibold tabular-nums">
              {formatMoney(quote.subtotal)}
            </dd>
          </div>
        </dl>
      ) : (
        <div className="flex flex-col gap-2" aria-hidden="true">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-6 w-full" />
        </div>
      )}

      {variant === 'page' && quote?.freeShippingThreshold ? (
        <FreeShippingProgress subtotal={quote.subtotal} threshold={quote.freeShippingThreshold} />
      ) : null}

      <p className="text-xs text-fg-muted">Хүргэлт дараагийн алхамд тооцогдоно.</p>

      <div className="flex flex-col gap-2">
        {canCheckout ? (
          <Link
            href="/checkout"
            onClick={onNavigate}
            className={buttonClasses({ size: 'lg', className: 'w-full' })}
          >
            Захиалах
          </Link>
        ) : (
          <Button size="lg" disabled loading={quoteStatus === 'loading'} className="w-full">
            Захиалах
          </Button>
        )}
        {variant === 'drawer' ? (
          <Link
            href="/cart"
            onClick={onNavigate}
            className={buttonClasses({ variant: 'secondary', className: 'w-full' })}
          >
            Сагс харах
          </Link>
        ) : null}
      </div>
    </div>
  )
}

function FreeShippingProgress({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  const remaining = Math.max(0, threshold - subtotal)
  const percent = Math.min(100, Math.round((subtotal / threshold) * 100))

  return (
    <div className="flex flex-col gap-2 rounded-md border border-line bg-bg p-3">
      <p className="text-sm">
        {remaining > 0 ? (
          <>
            Үнэгүй хүргэлт хүртэл{' '}
            <span className="font-semibold tabular-nums">{formatMoney(remaining)}</span> дутуу
          </>
        ) : (
          <span className="font-semibold text-accent-ink">Таны захиалгад хүргэлт үнэгүй</span>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Үнэгүй хүргэлтийн босго"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className="h-full rounded-full bg-accent-ink transition-[width] duration-[var(--duration-slow)]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
