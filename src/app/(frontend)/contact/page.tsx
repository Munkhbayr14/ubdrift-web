import type { Metadata } from 'next'
import Link from 'next/link'

import { SocialLinks } from '@/components/layout/SocialLinks'
import { DeliveryInfo } from '@/components/shop/DeliveryInfo'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { MapPinIcon, PhoneIcon } from '@/components/ui/icons'
import { formatPhone } from '@/lib/format'
import { getSiteSettings } from '@/lib/site-settings'

export const metadata: Metadata = {
  title: 'Холбоо барих',
  description: 'Утас, хаяг, хүргэлтийн мэдээлэл.',
  alternates: { canonical: '/contact' },
}

/** Бүх мэдээлэл admin → Тохиргоо дотроос. */
export default async function ContactPage() {
  const { phone, address, socialLinks, delivery } = await getSiteSettings()
  const hasSocial = Boolean(socialLinks && socialLinks.length > 0)
  const hasContact = Boolean(phone || address || hasSocial)

  return (
    <Container className="py-8 lg:py-12">
      <h1 className="mb-6 font-display text-heading font-semibold sm:text-4xl lg:mb-10">
        Холбоо барих
      </h1>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {hasContact ? (
          <div className="flex flex-col gap-6">
            {phone ? (
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-4 self-start font-display text-2xl font-semibold tabular-nums transition-colors hover:text-accent-ink sm:text-3xl"
              >
                <PhoneIcon className="size-7 shrink-0 text-accent-ink" />
                {formatPhone(phone)}
              </a>
            ) : null}
            {address ? (
              <p className="flex gap-4">
                <MapPinIcon className="size-7 shrink-0 text-accent-ink" />
                <span className="pt-0.5 whitespace-pre-line">{address}</span>
              </p>
            ) : null}
            {socialLinks && hasSocial ? (
              <SocialLinks links={socialLinks} className="-ml-2" />
            ) : null}
          </div>
        ) : (
          <EmptyState
            title="Холбоо барих мэдээлэл удахгүй нэмэгдэнэ"
            action={
              <Link href="/cars" className={buttonClasses()}>
                Машинууд үзэх
              </Link>
            }
          />
        )}
        <section aria-labelledby="delivery-heading">
          <h2 id="delivery-heading" className="mb-4 font-display text-lg font-semibold">
            Хүргэлт, төлбөр
          </h2>
          <DeliveryInfo delivery={delivery} />
        </section>
      </div>
    </Container>
  )
}
