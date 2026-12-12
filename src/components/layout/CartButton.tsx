import Link from 'next/link'

import { BagIcon } from '@/components/ui/icons'

/** Сагсны icon + тоо. count-ийг сагсны state (lib/cart) хийгдэх фазад холбоно. */
export function CartButton({ count }: { count: number }) {
  const label = count > 0 ? `Сагс, ${count} бараа` : 'Сагс'

  return (
    <Link
      href="/cart"
      aria-label={label}
      className="relative flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-2"
    >
      <BagIcon className="size-6" />
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-fg tabular-nums"
        >
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </Link>
  )
}
