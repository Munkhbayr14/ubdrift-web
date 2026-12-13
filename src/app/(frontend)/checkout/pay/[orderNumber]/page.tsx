import config from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { PaymentPanel } from '@/components/checkout/PaymentPanel'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { findOrderByNumber } from '@/lib/orders/find'
import { readStoredInvoice } from '@/lib/orders/invoice'

export const metadata: Metadata = { title: 'Төлбөр төлөх', robots: { index: false } }

type PayPageProps = { params: Promise<{ orderNumber: string }> }

/** Захиалагчийн нэр, утас, хаягийг энд гаргахгүй: холбоос мэдсэн хүн бүр нээж чадна. */
export default async function PayPage({ params }: PayPageProps) {
  const { orderNumber } = await params
  const payload = await getPayload({ config })
  const order = await findOrderByNumber(payload, orderNumber)
  if (!order) notFound()

  if (order.status === 'cancelled') {
    return (
      <Container className="py-section">
        <EmptyState
          title="Захиалга цуцлагдсан"
          description={`${order.orderNumber} захиалга цуцлагдсан тул төлбөр төлөх шаардлагагүй.`}
          action={
            <Link href="/cars" className={buttonClasses()}>
              Машинууд үзэх
            </Link>
          }
        />
      </Container>
    )
  }
  if (order.status !== 'pending_payment') redirect(`/checkout/success/${order.orderNumber}`)

  const invoice = order.qpayInvoiceId ? readStoredInvoice(order) : null

  return (
    <Container className="py-8 lg:py-12">
      <h1 className="mb-6 text-center font-display text-heading font-semibold lg:mb-8">
        QPay-ээр төлөх
      </h1>
      <PaymentPanel
        orderNumber={order.orderNumber}
        total={order.total}
        invoice={
          invoice
            ? { qrImage: invoice.qrImage, urls: invoice.urls, expiresAt: invoice.expiresAt }
            : null
        }
      />
    </Container>
  )
}
