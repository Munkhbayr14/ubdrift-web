import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { PrintButton } from '@/components/print/PrintButton'
import { formatDateTime, formatMoney, formatPhone } from '@/lib/format'
import { deliveryMethodLabel, formatOrderAddress } from '@/lib/orders/delivery'
import { orderStatusLabel } from '@/lib/orders/status'
import { DEFAULT_SHOP_NAME } from '@/lib/shop-name'

/** "PDF болгож хадгалах" үед файлын нэр болно */
export const metadata: Metadata = { title: 'Хүргэлтийн хуудас' }

type PrintPageProps = { params: Promise<{ id: string }> }

/** Хүргэлтийн хуудас (A4). Захиалагчийн хувийн мэдээлэлтэй тул зөвхөн нэвтэрсэн admin үзнэ. */
export default async function PrintOrderPage({ params }: PrintPageProps) {
  const { id } = await params
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(`/print/orders/${id}`)}`)

  const [{ docs }, settings] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: { id: { equals: Number(id) || 0 } },
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: false,
      user,
    }),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
  ])
  const order = docs[0]
  if (!order) notFound()

  const address = formatOrderAddress(order.customer)

  return (
    <>
      <div className="toolbar">
        <PrintButton />
      </div>
      <main className="sheet">
        <header className="slip-header">
          <div>
            <h1>Хүргэлтийн хуудас</h1>
            <p>{settings.shopName || DEFAULT_SHOP_NAME}</p>
            {settings.phone ? <p>Утас: {formatPhone(settings.phone)}</p> : null}
          </div>
          <div className="slip-meta">
            <p className="slip-number">{order.orderNumber}</p>
            <p>{formatDateTime(order.createdAt)}</p>
            <p>{orderStatusLabel(order.status)}</p>
          </div>
        </header>

        <dl className="recipient">
          <dt>Нэр</dt>
          <dd className="large">{order.customer.name}</dd>
          <dt>Утас</dt>
          <dd className="large">{formatPhone(order.customer.phone)}</dd>
          <dt>Хүргэлт</dt>
          <dd>{deliveryMethodLabel(order.deliveryMethod)}</dd>
          {address ? (
            <>
              <dt>Хаяг</dt>
              <dd>{address}</dd>
            </>
          ) : null}
          {order.customer.note ? (
            <>
              <dt>Тэмдэглэл</dt>
              <dd>{order.customer.note}</dd>
            </>
          ) : null}
        </dl>

        <table>
          <thead>
            <tr>
              <th scope="col">Бараа</th>
              <th scope="col" className="number">
                Нэгж үнэ
              </th>
              <th scope="col" className="number">
                Тоо
              </th>
              <th scope="col" className="number">
                Дүн
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id ?? item.productId}>
                <td>
                  {item.title} {item.scale ? <span className="muted">({item.scale})</span> : null}
                </td>
                <td className="number">{formatMoney(item.discountedUnitPrice)}</td>
                <td className="number">{item.qty}</td>
                <td className="number">{formatMoney(item.discountedUnitPrice * item.qty)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={3} className="number">
                Хүргэлт
              </th>
              <td className="number">
                {order.deliveryFee > 0 ? formatMoney(order.deliveryFee) : 'Үнэгүй'}
              </td>
            </tr>
            <tr className="total">
              <th colSpan={3} className="number">
                Нийт
              </th>
              <td className="number">{formatMoney(order.total)}</td>
            </tr>
          </tfoot>
        </table>

        <div className="signature">
          <p>Хүлээлгэн өгсөн</p>
          <p>Хүлээн авсан</p>
        </div>
      </main>
    </>
  )
}
