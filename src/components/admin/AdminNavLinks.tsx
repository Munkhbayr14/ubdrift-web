'use client'

import { useNav } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, type ComponentType, type SVGProps } from 'react'

import { CloseIcon } from '@/components/ui/icons'

import {
  BannerIcon,
  CarIcon,
  CategoriesIcon,
  DiscountIcon,
  ExternalIcon,
  FilesIcon,
  HomeIcon,
  LogoutIcon,
  OrdersIcon,
  ReviewIcon,
  SectionsIcon,
  SettingsIcon,
  UsersIcon,
} from './icons'
import styles from './AdminNav.module.css'

type NavItem = { label: string; href: string; icon: ComponentType<SVGProps<SVGSVGElement>> }

const ORDERS_HREF = '/admin/collections/orders'
const REVIEWS_HREF = '/admin/collections/testimonials'

const GROUPS: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [
      { label: 'Өнөөдөр', href: '/admin', icon: HomeIcon },
      { label: 'Захиалга', href: ORDERS_HREF, icon: OrdersIcon },
      { label: 'Машинууд', href: '/admin/collections/products', icon: CarIcon },
      { label: 'Ангилал', href: '/admin/collections/categories', icon: CategoriesIcon },
      { label: 'Хямдрал', href: '/admin/collections/discounts', icon: DiscountIcon },
    ],
  },
  {
    title: 'Сайтын нүүр хуудас',
    items: [
      { label: 'Нүүр хуудас угсрах', href: '/admin/globals/home-page', icon: SectionsIcon },
      { label: 'Баннер', href: '/admin/collections/banners', icon: BannerIcon },
      { label: 'Сэтгэгдэл', href: REVIEWS_HREF, icon: ReviewIcon },
    ],
  },
  {
    title: 'Бусад',
    items: [
      { label: 'Зураг, видео', href: '/admin/collections/media', icon: FilesIcon },
      { label: 'Тохиргоо', href: '/admin/globals/site-settings', icon: SettingsIcon },
      { label: 'Admin эрхтэй хүмүүс', href: '/admin/collections/users', icon: UsersIcon },
    ],
  },
]

function isCurrent(pathname: string, href: string): boolean {
  return href === '/admin' ? pathname === href : pathname.startsWith(href)
}

type AdminNavLinksProps = { shopName: string; toPrepare: number; newReviews: number }

export function AdminNavLinks({ shopName, toPrepare, newReviews }: AdminNavLinksProps) {
  const pathname = usePathname()
  const { navOpen, navRef, setNavOpen } = useNav()

  // Компьютерт цэс CSS-ээр үргэлж нээлттэй; утас, таблетад хуудас солиход хаагдана
  useEffect(() => {
    if (window.matchMedia('(max-width: 1024px)').matches) setNavOpen(false)
  }, [pathname, setNavOpen])

  return (
    <>
      {navOpen ? <div className={styles.backdrop} onClick={() => setNavOpen(false)} /> : null}
      <aside className={`nav ${navOpen ? 'nav--nav-open' : ''}`}>
        <div className={styles.scroll} ref={navRef}>
          <div className={styles.top}>
            <Link href="/admin" className={styles.brand}>
              {shopName}
            </Link>
            <button
              type="button"
              className={styles.close}
              aria-label="Цэс хаах"
              onClick={() => setNavOpen(false)}
            >
              <CloseIcon width="22" height="22" />
            </button>
          </div>
          <nav aria-label="Үндсэн цэс" className={styles.groups}>
            {GROUPS.map((group) => (
              <div key={group.title ?? 'main'}>
                {group.title ? <p className={styles.groupTitle}>{group.title}</p> : null}
                <ul>
                  {group.items.map(({ label, href, icon: ItemIcon }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className={styles.link}
                        aria-current={isCurrent(pathname, href) ? 'page' : undefined}
                      >
                        <ItemIcon width="20" height="20" />
                        {label}
                        {href === ORDERS_HREF && toPrepare > 0 ? (
                          <span className={styles.count} title={`Бэлтгэх захиалга: ${toPrepare}`}>
                            {toPrepare}
                          </span>
                        ) : null}
                        {href === REVIEWS_HREF && newReviews > 0 ? (
                          <span className={styles.count} title={`Шинэ сэтгэгдэл: ${newReviews}`}>
                            {newReviews}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className={styles.footer}>
            <a href="/" target="_blank" rel="noreferrer" className={styles.link}>
              <ExternalIcon width="20" height="20" />
              Сайтаа үзэх
            </a>
            <Link href="/admin/logout" prefetch={false} className={styles.link}>
              <LogoutIcon width="20" height="20" />
              Гарах
            </Link>
          </div>
        </div>
      </aside>
    </>
  )
}
