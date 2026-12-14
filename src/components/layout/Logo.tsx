import Image from 'next/image'
import Link from 'next/link'

import type { Media } from '@/payload-types'

type LogoProps = {
  shopName: string
  logo?: number | Media | null
}

/** SiteSettings-ийн лого; байхгүй бол дэлгүүрийн нэрийг wordmark болгоно. */
export function Logo({ shopName, logo }: LogoProps) {
  const image = typeof logo === 'object' ? logo : null
  const src = image?.url

  return (
    <Link href="/" className="inline-flex min-h-11 max-w-full items-center rounded-sm lg:shrink-0">
      {src ? (
        <Image
          src={src}
          alt={shopName}
          width={image?.width ?? 160}
          height={image?.height ?? 40}
          sizes="10rem"
          priority
          className="h-10 w-auto max-w-40 object-contain lg:h-8"
        />
      ) : (
        <span className="truncate font-display text-lg font-bold tracking-tight uppercase">
          {shopName}
          <span className="text-accent-ink" aria-hidden="true">
            .
          </span>
        </span>
      )}
    </Link>
  )
}
