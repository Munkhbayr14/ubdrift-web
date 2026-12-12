import Link from 'next/link'
import type { ComponentType, SVGProps } from 'react'

import { Container } from '@/components/ui/Container'
import {
  FacebookIcon,
  InstagramIcon,
  MapPinIcon,
  PhoneIcon,
  TikTokIcon,
  YouTubeIcon,
} from '@/components/ui/icons'
import { formatPhone } from '@/lib/format'
import type { SiteSetting } from '@/payload-types'

import { Logo } from './Logo'
import { NAV_LINKS } from './nav'

type SocialPlatform = NonNullable<SiteSetting['socialLinks']>[number]['platform']

const SOCIAL: Record<
  SocialPlatform,
  { label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }
> = {
  facebook: { label: 'Facebook', Icon: FacebookIcon },
  instagram: { label: 'Instagram', Icon: InstagramIcon },
  tiktok: { label: 'TikTok', Icon: TikTokIcon },
  youtube: { label: 'YouTube', Icon: YouTubeIcon },
}

const headingClass = 'mb-4 text-xs font-bold tracking-[0.2em] text-fg-muted uppercase'

type FooterProps = {
  shopName: string
  logo?: SiteSetting['logo']
  phone?: string | null
  address?: string | null
  socialLinks?: SiteSetting['socialLinks']
}

export function Footer({ shopName, logo, phone, address, socialLinks }: FooterProps) {
  const year = new Date().getFullYear()
  const hasSocial = Boolean(socialLinks && socialLinks.length > 0)

  return (
    <footer className="mt-section border-t border-line bg-surface">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-16">
        <div>
          <Logo shopName={shopName} logo={logo} />
          <p className="mt-3 max-w-xs text-sm text-fg-muted">RC drift машины онлайн дэлгүүр</p>
        </div>

        <nav aria-label="Footer цэс">
          <h2 className={headingClass}>Цэс</h2>
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-10 items-center text-sm transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Тохиргоонд холбоо барих мэдээлэл огт байхгүй бол баганыг нуух */}
        {phone || address || hasSocial ? (
          <div>
            <h2 className={headingClass}>Холбоо барих</h2>
            <ul className="flex flex-col gap-3 text-sm">
              {phone ? (
                <li>
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex min-h-10 items-center gap-3 transition-colors hover:text-accent"
                  >
                    <PhoneIcon className="size-5 shrink-0 text-fg-muted" />
                    <span className="tabular-nums">{formatPhone(phone)}</span>
                  </a>
                </li>
              ) : null}
              {address ? (
                <li className="flex gap-3">
                  <MapPinIcon className="size-5 shrink-0 text-fg-muted" />
                  <span className="whitespace-pre-line text-fg-muted">{address}</span>
                </li>
              ) : null}
            </ul>
            {socialLinks && hasSocial ? (
              <ul className="mt-4 -ml-3 flex gap-1" aria-label="Сошиал хуудсууд">
                {socialLinks.map(({ id, platform, url }) => {
                  const { label, Icon } = SOCIAL[platform]
                  return (
                    <li key={id ?? url}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="flex size-11 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
                      >
                        <Icon className="size-5" />
                      </a>
                    </li>
                  )
                })}
              </ul>
            ) : null}
          </div>
        ) : null}

        <div>
          <h2 className={headingClass}>Төлбөрийн арга</h2>
          <ul className="flex flex-wrap gap-2">
            <li className="inline-flex h-10 items-center rounded-md border border-line-strong bg-bg px-4 text-sm font-bold">
              QPay
            </li>
          </ul>
          <p className="mt-3 text-sm text-fg-muted">Банкны аппаар QR уншуулж төлнө.</p>
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="py-5 text-xs text-fg-muted">
          © {year} {shopName}
        </Container>
      </div>
    </footer>
  )
}
