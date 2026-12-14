'use client'

import Image from 'next/image'
import Link from 'next/link'

import { TrashIcon } from '@/components/ui/icons'
import { Price } from '@/components/ui/Price'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCart } from '@/lib/cart/context'
import type { QuoteLine } from '@/lib/cart/quote'
import { MAX_LINE_QTY, type CartItem } from '@/lib/cart/state'
import { cn } from '@/lib/cn'

type CartLinesProps = {
  /** Барааны холбоос дээр дарахад (drawer хаах) */
  onNavigate?: () => void
  className?: string
}

/** Сагсны мөрүүд (drawer болон /cart хуудас). Үнэ, нэр, зураг quote-оос. */
export function CartLines({ onNavigate, className }: CartLinesProps) {
  const { items, quote, quoteFresh, warnings } = useCart()

  return (
    <ul aria-busy={!quoteFresh || undefined} className={cn('divide-y divide-line', className)}>
      {items.map((item) => {
        const line = quote?.lines.find((l) => l.productId === item.productId)
        return (
          <li key={item.productId} className="py-4 first:pt-0 last:pb-0">
            {line ? (
              <CartLineItem
                item={item}
                line={line}
                messages={warnings
                  .filter((w) => w.productId === item.productId)
                  .map((w) => w.message)}
                onNavigate={onNavigate}
              />
            ) : (
              <div className="flex gap-3" aria-hidden="true">
                <Skeleton className="size-20 shrink-0 rounded-md" />
                <div className="flex flex-1 flex-col gap-2 pt-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="mt-2 h-9 w-28" />
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

type CartLineItemProps = {
  item: CartItem
  line: QuoteLine
  messages: string[]
  onNavigate?: () => void
}

function CartLineItem({ item, line, messages, onNavigate }: CartLineItemProps) {
  const { setQty, remove } = useCart()
  const title = line.title ?? 'Худалдаалагдахгүй бараа'
  const href = line.slug ? `/cars/${line.slug}` : null
  const discountLabel = line.available ? line.discountLabel : null

  const image = line.image ? (
    <Image
      src={line.image.url}
      alt=""
      width={line.image.width}
      height={line.image.height}
      sizes="5rem"
      // Мөрүүд зөвхөн drawer нээгдэх эсвэл /cart хуудсанд (дэлгэцэн дээр) render болно
      loading="eager"
      className={cn('size-full object-cover', !line.available && 'opacity-50 grayscale')}
    />
  ) : null

  return (
    <div className="flex gap-3">
      <div className="size-20 shrink-0 overflow-hidden rounded-md border border-line bg-surface-2">
        {href ? (
          <Link href={href} onClick={onNavigate} tabIndex={-1} aria-hidden="true">
            {image}
          </Link>
        ) : (
          image
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="leading-snug font-semibold">
              {href ? (
                <Link href={href} onClick={onNavigate} className="hover:text-accent-ink">
                  {title}
                </Link>
              ) : (
                title
              )}
            </p>
            {line.scale || discountLabel ? (
              <p className="mt-0.5 text-xs text-fg-muted">
                {line.scale}
                {line.scale && discountLabel ? ' · ' : null}
                {discountLabel ? (
                  <span className="font-semibold text-sale-ink">{discountLabel}</span>
                ) : null}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => remove(item.productId)}
            aria-label={`${title} сагснаас хасах`}
            className="-mt-2 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <TrashIcon className="size-5" />
          </button>
        </div>

        {line.available ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <QuantityStepper
              size="sm"
              value={item.qty}
              min={1}
              max={Math.min(line.stock, MAX_LINE_QTY)}
              onChange={(qty) => setQty(item.productId, qty, line.stock)}
              label={`${title} тоо ширхэг`}
            />
            <Price
              price={line.unitPrice * line.qty}
              finalPrice={line.lineTotal}
              size="sm"
              className="justify-end text-right"
            />
          </div>
        ) : (
          <p className="text-sm font-medium text-fg-muted">Одоогоор худалдаалагдахгүй байна</p>
        )}

        {messages.length > 0 ? (
          <ul className="flex flex-col gap-1 text-xs font-medium text-sale-ink">
            {messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
