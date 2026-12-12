import type { Metadata } from 'next'

import { CartView } from '@/components/cart/CartView'
import { Container } from '@/components/ui/Container'

export const metadata: Metadata = {
  title: 'Сагс',
  // Хэрэглэгч бүрт өөр, хайлтад гарах шаардлагагүй
  robots: { index: false },
}

export default function CartPage() {
  return (
    <Container className="py-8 lg:py-12">
      <h1 className="mb-6 font-display text-heading font-semibold lg:mb-10">Сагс</h1>
      <CartView />
    </Container>
  )
}
