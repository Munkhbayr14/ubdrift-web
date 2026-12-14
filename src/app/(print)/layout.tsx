import type { ReactNode } from 'react'

import './print.css'

export const metadata = { robots: { index: false, follow: false } }

/** Хэвлэх хуудсууд: дэлгүүрийн header, footer, бараан горимгүй */
export default function PrintLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  )
}
