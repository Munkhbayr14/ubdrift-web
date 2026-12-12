import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { SearchIcon } from '@/components/ui/icons'
import type { Media } from '@/payload-types'

import { CartButton } from './CartButton'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { NAV_LINKS } from './nav'

type HeaderProps = {
  shopName: string
  logo?: number | Media | null
  phone?: string | null
  cartCount: number
}

export function Header({ shopName, logo, phone, cartCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <Container className="flex h-16 items-center gap-2 lg:gap-10">
        <MobileMenu phone={phone} />
        <Logo shopName={shopName} logo={logo} />
        <nav aria-label="Үндсэн цэс" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-fg-muted transition-colors hover:text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 -mr-2">
          <Link
            href="/search"
            aria-label="Хайх"
            className="flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-2"
          >
            <SearchIcon className="size-6" />
          </Link>
          <CartButton count={cartCount} />
        </div>
      </Container>
    </header>
  )
}
