import config from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import { OrderProgress } from '@/components/order/OrderProgress'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Input } from '@/components/ui/Input'
import { formatDateTime, formatMoney } from '@/lib/format'
import { deliveryMethodLabel } from '@/lib/orders/delivery'
import { findOrderByNumber } from '@/lib/orders/find'
import { normalizePhone } from '@/lib/phone'
import { isRateLimited, RATE_LIMIT_MESSAGE } from '@/lib/rate-limit'

export const metadata: Metadata = {
  title: 'Захиалгын төлөв',
  robots: { index: false },
  // URL-д утасны дугаар байдаг тул өөр сайт руу Referer-ээр дамжуулахгүй
  referrer: 'no-referrer',
}

type OrderPageProps = {
  params: Promise<{ orderNumber: string }>
  searchParams: Promise<{ phone?: string | string[] }>
}

/**
 * Захиалгын төлөв шалгах. Утас таарвал л харуулна; дугаар буруу, утас таараагүй хоёрт ижил хариу
 * өгнө (захиалга байгаа эсэхийг таах боломжгүй). Нэр, хаягийг энд гаргахгүй. Утасны дугаарыг
 * дараалан туршихаас оролдлогын тоог хязгаарлана.
 */
export default async function OrderStatusPage({ params, searchParams }: OrderPageProps) {
  const [{ orderNumber }, query] = await Promise.all([params, searchParams])
  const phone = typeof query.phone === 'string' ? normalizePhone(query.phone) : ''

  const limited = phone !== '' && (await isRateLimited('order-lookup'))
  const found =
    phone && !limited
      ? await findOrderByNumber(await getPayload({ config }), orderNumber.toUpperCase())
      : null
  const order = found?.customer.phone === phone ? found : null

  return (
    <Container className="py-8 lg:py-12">
      <div className="mx-auto max-w-xl">
        <h1 className="font-display text-heading font-semibold">Захиалгын төлөв</h1>
        {order ? (
          <>
            <p className="mt-2 text-fg-muted tabular-nums">
              {order.orderNumber}, {formatDateTime(order.createdAt)}
            </p>
            <div className="mt-6 rounded-xl border border-line bg-surface p-5 sm:p-8">
              <OrderProgress status={order.status} deliveryMethod={order.deliveryMethod} />
              {order.status === 'pending_payment' ? (
                <Link
                  href={`/checkout/pay/${order.orderNumber}`}
                  className={buttonClasses({ size: 'lg', className: 'mt-6 w-full' })}
                >
                  QPay-ээр төлөх
                </Link>
              ) : null}

              <dl className="mt-6 flex flex-col gap-3 border-t border-line pt-5 text-sm">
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
                  <dt className="text-fg-muted">
                    Хүргэлт ({deliveryMethodLabel(order.deliveryMethod)})
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    {order.deliveryFee > 0 ? formatMoney(order.deliveryFee) : 'Үнэгүй'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                  <dt className="text-base font-semibold">Нийт</dt>
                  <dd className="font-display text-xl font-semibold tabular-nums">
                    {formatMoney(order.total)}
                  </dd>
                </div>
              </dl>
            </div>
          </>
        ) : (
          <form className="mt-6 flex flex-col gap-5 rounded-xl border border-line bg-surface p-5 sm:p-8">
            <p className="text-fg-muted">
              <span className="font-semibold text-fg">{orderNumber.toUpperCase()}</span> захиалгыг
              харахын тулд захиалахдаа бичсэн утасны дугаараа оруулна уу.
            </p>
            <Input
              label="Утас"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              maxLength={12}
              placeholder="9911 2233"
              defaultValue={phone}
              error={
                limited
                  ? RATE_LIMIT_MESSAGE
                  : phone
                    ? 'Захиалга олдсонгүй. Захиалгын дугаар, утсаа шалгана уу.'
                    : undefined
              }
            />
            <Button type="submit" size="lg">
              Төлөв харах
            </Button>
          </form>
        )}
      </div>
    </Container>
  )
}
