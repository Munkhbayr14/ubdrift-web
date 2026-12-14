import type { MetadataRoute } from 'next'

import { DEFAULT_SHOP_NAME } from '@/lib/shop-name'
import { THEME_COLORS } from '@/lib/theme'

/** Утасны нүүр дэлгэцэд нэмэхэд харагдах нэр, icon */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: DEFAULT_SHOP_NAME,
    short_name: DEFAULT_SHOP_NAME,
    description: 'RC drift машины онлайн дэлгүүр',
    lang: 'mn',
    start_url: '/',
    display: 'browser',
    background_color: THEME_COLORS.light,
    theme_color: THEME_COLORS.light,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
