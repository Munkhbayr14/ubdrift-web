'use client'

import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { BagIcon } from '@/components/ui/icons'
import { Sheet } from '@/components/ui/Sheet'
import { useCart } from '@/lib/cart/context'

import { CartLines } from './CartLines'
import { CartSummary } from './CartSummary'

/** Баруун талаас гарах сагс. Бараа нэмэхэд болон header-ийн сагсны товчоор нээгдэнэ. */
export function CartDrawer() {
  const { drawerOpen, drawerNotice, closeDrawer, items, hydrated } = useCart()
  const hasItems = hydrated && items.length > 0

  return (
    <Sheet
      open={drawerOpen}
      onClose={closeDrawer}
      title="Сагс"
      side="right"
      footer={hasItems ? <CartSummary variant="drawer" onNavigate={closeDrawer} /> : undefined}
    >
      {drawerNotice ? (
        <p
          role="status"
          className="mb-5 rounded-md border border-accent-ink/40 bg-accent/20 px-4 py-3 text-sm font-semibold"
        >
          {drawerNotice}
        </p>
      ) : null}
      {hasItems ? (
        <CartLines onNavigate={closeDrawer} />
      ) : (
        <EmptyState
          icon={<BagIcon />}
          title="Сагс хоосон байна"
          description="Таалагдсан машинаа сагсандаа нэмээрэй."
          action={
            <Link href="/cars" onClick={closeDrawer} className={buttonClasses()}>
              Машинууд үзэх
            </Link>
          }
        />
      )}
    </Sheet>
  )
}
