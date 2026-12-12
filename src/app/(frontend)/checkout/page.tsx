import type { Metadata } from 'next'

import { CheckoutView } from '@/components/checkout/CheckoutView'
import { Container } from '@/components/ui/Container'
import { getSiteSettings } from '@/lib/site-settings'

export const metadata: Metadata = {
  title: 'Захиалга',
  robots: { index: false },
}

export default async function CheckoutPage() {
  const settings = await getSiteSettings()

  return (
    <Container className="py-8 lg:py-12">
      <h1 className="mb-6 font-display text-heading font-semibold lg:mb-10">Захиалга</h1>
      <CheckoutView delivery={settings.delivery} pickupAddress={settings.address ?? null} />
    </Container>
  )
}
