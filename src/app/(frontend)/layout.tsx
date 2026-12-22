import type { Metadata, Viewport } from 'next'
import { Geologica, Manrope, Unbounded } from 'next/font/google'
import React from 'react'

import { CartDrawer } from '@/components/cart/CartDrawer'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { CartProvider } from '@/lib/cart/context'
import { DEFAULT_OG_IMAGE } from '@/lib/og-image'
import { DEFAULT_SHOP_NAME, DEFAULT_TAGLINE } from '@/lib/shop-name'
import { getSiteSettings } from '@/lib/site-settings'
import { getSiteOrigin } from '@/lib/site-url'
import { THEME_COLORS, THEME_INIT_SCRIPT } from '@/lib/theme'

import './styles.css'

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

// Зөвхөн гарчгийн Ө, Ү үсэгт (Unbounded-д байхгүй, styles.css --font-display-ийг үз)
const geologica = Geologica({
  subsets: ['cyrillic-ext'],
  variable: '--font-geologica',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const shopName = settings.shopName || DEFAULT_SHOP_NAME
  return {
    // OG зураг, canonical-ийг абсолют URL болгоход хэрэгтэй
    metadataBase: new URL(await getSiteOrigin()),
    title: { default: shopName, template: `%s | ${shopName}` },
    description: settings.tagline || DEFAULT_TAGLINE,
    openGraph: {
      siteName: shopName,
      locale: 'mn_MN',
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: 'summary_large_image' },
  }
}

export const viewport: Viewport = {
  themeColor: THEME_COLORS.light,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings()
  const shopName = settings.shopName || DEFAULT_SHOP_NAME
  const announcement = settings.announcementBar?.isActive ? settings.announcementBar.text : null

  return (
    // data-theme-ийг доорх script hydration-оос өмнө тавьдаг тул зөрөөг үл тоомсорлоно
    <html
      lang="mn"
      className={`${manrope.variable} ${unbounded.variable} ${geologica.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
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
            tagline={settings.tagline || DEFAULT_TAGLINE}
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
