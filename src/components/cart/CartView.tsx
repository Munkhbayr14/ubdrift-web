'use client'

import Link from 'next/link'
import { useEffect } from 'react'

import { buttonClasses } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { BagIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCart } from '@/lib/cart/context'

import { CartLines } from './CartLines'
import { CartSummary } from './CartSummary'

/** /cart хуудасны агуулга: мөрүүд + баруун талд sticky дүнгийн карт. */
export function CartView() {
  const { items, hydrated, watchQuote } = useCart()

  // Энэ хуудас нээлттэй байх хугацаанд quote татна
  useEffect(() => watchQuote(), [watchQuote])

  if (!hydrated) {
    return <Skeleton className="h-48 w-full rounded-lg" />
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<BagIcon />}
        title="Сагс хоосон байна"
        description="Таалагдсан машинаа сагсандаа нэмээрэй."
        action={
          <Link href="/cars" className={buttonClasses()}>
            Машинууд үзэх
          </Link>
        }
      />
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
      <section
        aria-labelledby="cart-lines-heading"
        className="rounded-lg border border-line bg-surface p-4 sm:p-6"
      >
        <h2 id="cart-lines-heading" className="sr-only">
          Сагсан дахь бараа
        </h2>
        <CartLines />
      </section>
      <aside aria-labelledby="cart-summary-heading" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 id="cart-summary-heading" className="mb-4 font-display text-base font-semibold">
            Захиалгын дүн
          </h2>
          <CartSummary variant="page" />
        </div>
      </aside>
    </div>
  )
}
