import type { UIFieldServerProps } from 'payload'

import { MapPinIcon, PhoneIcon } from '@/components/ui/icons'
import { formatDateTime, formatMoney, formatPhone } from '@/lib/format'
import { resizedImageUrl } from '@/lib/image-loader'
import { deliveryMethodLabel, formatOrderAddress } from '@/lib/orders/delivery'
import type { Order } from '@/payload-types'

import styles from './OrderSummaryField.module.css'

/** Захиалгын дэлгэрэнгүй: хэнд, хаашаа, юу. Захиалга засагдахгүй тул талбар биш текстээр харуулна. */
export function OrderSummaryField({ data }: UIFieldServerProps) {
  const order = data as Order
  const { customer } = order
  if (!customer?.phone) return null
  const address = formatOrderAddress(customer)

  return (
    <div className={styles.summary}>
      <section className={styles.card}>
        <h2>Захиалагч</h2>
        <p className={styles.name}>{customer.name}</p>
        <p className={styles.line}>
          <PhoneIcon width="20" height="20" />
          <a href={`tel:${customer.phone}`} className={styles.phone}>
            {formatPhone(customer.phone)}
          </a>
        </p>
        <p className={styles.line}>
          <MapPinIcon width="20" height="20" />
          <span>
            {deliveryMethodLabel(order.deliveryMethod)}
            {address ? <strong className={styles.address}>{address}</strong> : null}
          </span>
        </p>
        {customer.note ? (
          <div className={styles.note}>
            <p>Захиалагчийн тэмдэглэл</p>
            <p>{customer.note}</p>
          </div>
        ) : null}
        {customer.email ? <p className={styles.muted}>{customer.email}</p> : null}
      </section>

      <section className={styles.card}>
        <h2>Бараа</h2>
        <ul className={styles.items}>
          {(order.items ?? []).map((item) => (
            <li key={item.id ?? item.productId}>
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- жижиг, бэлэн хэмжээтэй зураг
                <img src={resizedImageUrl(item.image, 320)} alt="" width={56} height={56} />
              ) : (
                <span className={styles.noImage} />
              )}
              <span className={styles.itemTitle}>
                {item.title}
                <span className={styles.muted}>
                  {item.scale ? `${item.scale}, ` : ''}
                  {formatMoney(item.discountedUnitPrice)}
                </span>
              </span>
              <span className={styles.qty}>{item.qty} ш</span>
              <span className={styles.money}>
                {formatMoney(item.discountedUnitPrice * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <dl className={styles.totals}>
          <div>
            <dt>Хүргэлт</dt>
            <dd>{order.deliveryFee > 0 ? formatMoney(order.deliveryFee) : 'Үнэгүй'}</dd>
          </div>
          <div className={styles.total}>
            <dt>Нийт</dt>
            <dd>{formatMoney(order.total)}</dd>
          </div>
        </dl>
        <p className={styles.muted}>
          Захиалсан: {formatDateTime(order.createdAt)}
          {order.paidAt ? `. Төлсөн: ${formatDateTime(order.paidAt)}` : ''}
        </p>
      </section>
    </div>
  )
}
