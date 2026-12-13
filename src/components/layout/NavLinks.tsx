'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

import { cn } from '@/lib/cn'

import { NAV_LINKS } from './nav'

/** Одоо байгаа хуудсанд тохирох цэсний холбоос. /cars?sale=1 нь "Машинууд" биш "Хямдрал". */
function useActiveHref(): string {
  const pathname = usePathname()
  const onSale = useSearchParams().get('sale') === '1'
  if (pathname === '/cars' && onSale) return '/cars?sale=1'
  return pathname.startsWith('/cars/') ? '/cars' : pathname
}

/** Том дэлгэцийн цэс: хэрэглэгч аль хэсэгт байгааг тодруулна. */
export function NavLinks() {
  return <NavList activeHref={useActiveHref()} />
}

export function NavList({ activeHref }: { activeHref?: string }) {
  return (
    <ul className="flex items-center gap-1">
      {NAV_LINKS.map((link) => {
        const active = link.href === activeHref
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                active ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-fg/10',
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
