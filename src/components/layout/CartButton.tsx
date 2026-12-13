'use client'

import Link from 'next/link'

import { BagIcon } from '@/components/ui/icons'
import { useCart } from '@/lib/cart/context'
import { cn } from '@/lib/cn'

import { headerIconButtonClasses } from './icon-button'

/**
 * Сагсны icon + тоо. Тоо localStorage уншсаны дараа л гарна (server дээр үргэлж 0 → hydration зөрөхгүй).
 * Дарахад drawer нээгдэнэ; шинэ tab-д нээх, JS-гүй үед /cart руу очно.
 */
export function CartButton() {
  const { count, hydrated, openDrawer } = useCart()
  const visibleCount = hydrated ? count : 0
  const label = visibleCount > 0 ? `Сагс, ${visibleCount} бараа` : 'Сагс'

  return (
    <Link
      href="/cart"
      aria-label={label}
      aria-haspopup="dialog"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
        event.preventDefault()
        openDrawer()
      }}
      className={cn('relative', headerIconButtonClasses)}
    >
      <BagIcon className="size-6" />
      {visibleCount > 0 ? (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-fg tabular-nums"
        >
          {visibleCount > 99 ? '99+' : visibleCount}
        </span>
      ) : null}
    </Link>
  )
}
