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
 * Утас, таблетад: бүтэн өргөн мөр (цэс | лого голд | хайлт, сагс).
 * Том дэлгэцэд (lg) хуудасны дээр хөвнө: ард нь агуулга бүдэг харагдана. Нийт өндөр нь 4.75rem
 * (дээд зай 0.75 + мөр 4); Hero үүний доогуур `lg:-mt-19`-өөр орно.
 */
export function Header({ shopName, logo, phone }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 max-lg:border-b max-lg:border-line max-lg:bg-surface lg:pointer-events-none lg:pt-3">
      <Container className="max-lg:px-2">
        <div className="grid h-16 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-1 lg:pointer-events-auto lg:flex lg:gap-5 lg:rounded-xl lg:border lg:border-fg/15 lg:bg-surface/85 lg:pr-2.5 lg:pl-5 lg:shadow-md lg:backdrop-blur-lg lg:dark:bg-surface/70">
          <MobileMenu phone={phone} />
          <Logo shopName={shopName} logo={logo} />
          <HeaderSearch />
          <nav aria-label="Үндсэн цэс" className="mx-auto hidden lg:block">
            {/* useSearchParams: статик 404 хуудсанд fallback нь идэвхтэй холбоосгүй цэс */}
            <Suspense fallback={<NavList />}>
              <NavLinks />
            </Suspense>
          </nav>
          <div className="flex items-center justify-self-end lg:gap-1.5">
            <SearchButton />
            {/* Утсанд горим солих товч цэсэн дотор (MobileMenu) */}
            <div className="max-lg:hidden">
              <ThemeToggle />
            </div>
            <CartButton />
          </div>
        </div>
      </Container>
    </header>
  )
}
