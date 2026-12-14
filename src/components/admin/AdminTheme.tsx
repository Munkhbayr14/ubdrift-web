'use client'

import { Manrope } from 'next/font/google'
import type { ReactNode } from 'react'

const manrope = Manrope({ subsets: ['latin', 'cyrillic', 'cyrillic-ext'], display: 'swap' })

/** Admin-д дэлгүүртэй ижил фонт. Өнгө, хэмжээ: app/(payload)/custom.scss */
export function AdminTheme({ children }: { children: ReactNode }) {
  return (
    <>
      <style>{`:root{--font-body:${manrope.style.fontFamily},system-ui,sans-serif}`}</style>
      {children}
    </>
  )
}
