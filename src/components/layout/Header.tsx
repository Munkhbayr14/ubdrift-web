import { Suspense } from 'react'

import { Container } from '@/components/ui/Container'
import type { Media } from '@/payload-types'

import { CartButton } from './CartButton'
import { HeaderSearch } from './HeaderSearch'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { NavLinks, NavList } from './NavLinks'
import { SearchButton } from './SearchButton'
import { ThemeToggle } from './ThemeToggle'

type HeaderProps = {
  shopName: string
  logo?: number | Media | null
  phone?: string | null
}

/**
 * Хуудасны дээр хөвж байрлах мөр: ард нь агуулга бүдэг харагдана.
 * Нийт өндөр нь 4.75rem (дээд зай 0.75 + мөр 4); Hero үүний доогуур `-mt-19`-өөр орно.
 */
export function Header({ shopName, logo, phone }: HeaderProps) {
  return (
    <header className="pointer-events-none sticky top-0 z-40 pt-3">
      <Container className="max-sm:px-3">
        <div className="pointer-events-auto flex h-16 items-center gap-1 rounded-xl border border-fg/15 bg-surface/85 px-1.5 shadow-md backdrop-blur-lg dark:bg-surface/70 sm:gap-2 sm:px-2.5 lg:gap-5 lg:pl-5">
          <MobileMenu phone={phone} />
          <Logo shopName={shopName} logo={logo} />
          <HeaderSearch />
          <nav aria-label="Үндсэн цэс" className="mx-auto hidden lg:block">
            {/* useSearchParams: статик 404 хуудсанд fallback нь идэвхтэй холбоосгүй цэс */}
            <Suspense fallback={<NavList />}>
              <NavLinks />
            </Suspense>
          </nav>
          <div className="flex items-center sm:gap-1.5 max-lg:ml-auto">
            <SearchButton />
            <ThemeToggle />
            <CartButton />
          </div>
        </div>
      </Container>
    </header>
  )
}
