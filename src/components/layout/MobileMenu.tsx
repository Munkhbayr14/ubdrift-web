'use client'

import Link from 'next/link'
import { useState } from 'react'

import { MenuIcon, PhoneIcon } from '@/components/ui/icons'
import { Sheet } from '@/components/ui/Sheet'
import { cn } from '@/lib/cn'
import { formatPhone } from '@/lib/format'

import { headerIconButtonClasses } from './icon-button'
import { NAV_LINKS } from './nav'
import { ThemeToggle } from './ThemeToggle'

export function MobileMenu({ phone }: { phone?: string | null }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Цэс нээх"
        aria-haspopup="dialog"
        className={cn(headerIconButtonClasses, 'lg:hidden')}
      >
        <MenuIcon className="size-6" />
      </button>
      <Sheet
        open={open}
        onClose={close}
        title="Цэс"
        side="left"
        footer={
          phone ? (
            <a
              href={`tel:${phone}`}
              className="flex min-h-11 items-center gap-3 rounded-md text-fg-muted transition-colors hover:text-fg"
            >
              <PhoneIcon className="size-5" />
              <span className="font-semibold tabular-nums">{formatPhone(phone)}</span>
            </a>
          ) : undefined
        }
      >
        <nav aria-label="Үндсэн цэс">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="flex min-h-14 items-center border-b border-line font-display text-xl font-semibold transition-colors hover:text-accent-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle withLabel />
      </Sheet>
    </>
  )
}
