import type { Metadata, Viewport } from 'next'
import { Manrope, Unbounded } from 'next/font/google'
import React from 'react'

import { CartDrawer } from '@/components/cart/CartDrawer'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { CartProvider } from '@/lib/cart/context'
import { DEFAULT_SHOP_NAME, getSiteSettings } from '@/lib/site-settings'
import { getSiteOrigin } from '@/lib/site-url'

import './styles.css'

// Монгол үсэг (Ө, Ү) cyrillic-ext subset-д багтдаг
const manrope = Manrope({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-manrope',
  display: 'swap',
})

const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-unbounded',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const shopName = settings.shopName || DEFAULT_SHOP_NAME
  return {
    // OG зураг, canonical-ийг абсолют URL болгоход хэрэгтэй
    metadataBase: new URL(await getSiteOrigin()),
    title: { default: shopName, template: `%s | ${shopName}` },
    description: 'RC drift машины онлайн дэлгүүр',
    openGraph: { siteName: shopName, locale: 'mn_MN', type: 'website' },
  }
}

export const viewport: Viewport = {
  themeColor: '#0b0c0e',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings()
  const shopName = settings.shopName || DEFAULT_SHOP_NAME
  const announcement = settings.announcementBar?.isActive ? settings.announcementBar.text : null

  return (
    <html lang="mn" className={`${manrope.variable} ${unbounded.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#main"
          className="sr-only rounded-md bg-accent px-4 py-3 font-semibold text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Үндсэн агуулга руу шилжих
        </a>
        {announcement ? <AnnouncementBar text={announcement} /> : null}
        <CartProvider>
          <Header shopName={shopName} logo={settings.logo} phone={settings.phone} />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer
            shopName={shopName}
            logo={settings.logo}
            phone={settings.phone}
            address={settings.address}
            socialLinks={settings.socialLinks}
          />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  )
}
