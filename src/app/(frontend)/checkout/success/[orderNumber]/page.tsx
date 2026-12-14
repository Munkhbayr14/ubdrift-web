import config from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { ClearPaidCart } from '@/components/checkout/ClearPaidCart'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { CheckIcon } from '@/components/ui/icons'
import { formatMoney, formatPhone } from '@/lib/format'
import { findOrderByNumber } from '@/lib/orders/find'
import { getSiteSettings } from '@/lib/site-settings'

export const metadata: Metadata = { title: 'Захиалга баталгаажлаа', robots: { index: false } }

type SuccessPageProps = { params: Promise<{ orderNumber: string }> }

/** Захиалагчийн нэр, утас, хаягийг энд гаргахгүй: холбоос мэдсэн хүн бүр нээж чадна. */
export default async function SuccessPage({ params }: SuccessPageProps) {
  const { orderNumber } = await params
  const payload = await getPayload({ config })
  const [order, settings] = await Promise.all([
    findOrderByNumber(payload, orderNumber),
    getSiteSettings(),
  ])
  if (!order) notFound()
  if (order.status === 'pending_payment' || order.status === 'cancelled') {
    redirect(`/checkout/pay/${order.orderNumber}`)
  }

  return (
    <Container className="py-8 lg:py-12">
      <ClearPaidCart orderNumber={order.orderNumber} />
      <div className="mx-auto max-w-xl rounded-xl border border-line bg-surface p-6 sm:p-10">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-fg">
          <CheckIcon className="size-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl leading-tight font-semibold text-balance sm:text-3xl">
          Төлбөр амжилттай
        </h1>
        <p className="mt-3 text-fg-muted text-pretty">
          {order.deliveryMethod === 'pickup'
            ? 'Захиалгыг бэлдээд тантай утсаар холбогдоно.'
            : 'Захиалгыг бэлдээд хүргэлтийн өмнө тантай утсаар холбогдоно.'}
        </p>

        <dl className="mt-6 flex flex-col gap-3 border-y border-line py-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">Захиалгын дугаар</dt>
            <dd className="font-semibold tabular-nums">{order.orderNumber}</dd>
          </div>
          {order.items.map((item) => (
            <div key={item.id ?? item.productId} className="flex justify-between gap-4">
              <dt>
                {item.title} <span className="text-fg-muted tabular-nums">× {item.qty}</span>
              </dt>
              <dd className="font-semibold tabular-nums">
                {formatMoney(item.discountedUnitPrice * item.qty)}
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">Хүргэлт</dt>
            <dd className="font-semibold tabular-nums">
              {order.deliveryFee > 0 ? formatMoney(order.deliveryFee) : 'Үнэгүй'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-semibold">Төлсөн дүн</dt>
            <dd className="font-display text-lg font-semibold tabular-nums">
              {formatMoney(order.total)}
            </dd>
          </div>
        </dl>

        <p className="mt-5 text-sm text-fg-muted">
          Захиалгын дугаараа хадгалаарай.
          {settings.phone ? (
            <>
              {' '}
              Асуух зүйл байвал{' '}
              <a
                href={`tel:${settings.phone}`}
                className="font-semibold text-fg underline underline-offset-4"
              >
                {formatPhone(settings.phone)}
              </a>
            </>
          ) : null}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/order/${order.orderNumber}`} className={buttonClasses()}>
            Захиалгын төлөв харах
          </Link>
          <Link href="/cars" className={buttonClasses({ variant: 'secondary' })}>
            Бусад машиныг үзэх
          </Link>
        </div>
      </div>
    </Container>
  )
}
