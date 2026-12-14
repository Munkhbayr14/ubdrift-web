import Link from 'next/link'
import type { ServerProps } from 'payload'

import { ArrowRightIcon, PlusIcon } from '@/components/ui/icons'
import { formatDateTime, formatMoney, formatPhone } from '@/lib/format'
import { getDashboardStats, getSetupTasks } from '@/lib/orders/stats'
import { nextOrderStep, orderStatusLabel } from '@/lib/orders/status'

import styles from './Dashboard.module.css'
import { OrderStatusBadge } from './OrderStatusCell'

const WEEKDAYS = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя']
const UB_OFFSET_MS = 8 * 60 * 60 * 1000

/** Улаанбаатарын өдрөөр */
const weekday = (date: Date) => WEEKDAYS[new Date(date.getTime() + UB_OFFSET_MS).getUTCDay()]

const statusHref = (status: string) =>
  `/admin/collections/orders?where[or][0][and][0][status][equals]=${status}`

/** Admin-ы нүүр: одоо юу хийх вэ (захиалга), дутуу тохиргоо, борлуулалт, дуусаж буй машин. */
export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null
  const [stats, setup] = await Promise.all([getDashboardStats(payload), getSetupTasks(payload)])
  const missing = setup.filter((task) => !task.done)
  const maxSales = Math.max(1, ...stats.sales.map((day) => day.total))

  return (
    <div className={`gutter--left gutter--right ${styles.dashboard}`}>
      <header className={styles.header}>
        <h1>Өнөөдөр</h1>
        <Link href="/admin/collections/products/create" className={styles.primary}>
          <PlusIcon width="20" height="20" />
          Машин нэмэх
        </Link>
      </header>

      {missing.length > 0 ? (
        <section className={styles.setup}>
          <h2>Дэлгүүрээ бэлэн болгоход {missing.length} зүйл дутуу</h2>
          <ul>
            {missing.map((task) => (
              <li key={task.label}>
                <Link href={task.href}>
                  <span>
                    <strong>{task.label}</strong>
                    {task.hint}
                  </span>
                  <ArrowRightIcon width="20" height="20" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2>Захиалга</h2>
        <ul className={styles.pipeline}>
          {stats.statusCounts.map(({ status, count }) => (
            <li key={status}>
              <Link href={statusHref(status)}>
                <strong>{count}</strong> {orderStatusLabel(status)}
              </Link>
            </li>
          ))}
        </ul>

        {stats.activeOrders.length > 0 ? (
          <ul className={styles.orders}>
            {stats.activeOrders.map((order) => (
              <li key={order.id}>
                <Link href={`/admin/collections/orders/${order.id}`}>
                  <span className={styles.task}>
                    {nextOrderStep(order.status, order.deliveryMethod === 'pickup')?.task}
                    <OrderStatusBadge status={order.status} />
                  </span>
                  <span className={styles.customer}>
                    {order.customer.name}, {formatPhone(order.customer.phone)}
                    <span>
                      {order.orderNumber}
                      {order.paidAt ? `, төлсөн ${formatDateTime(order.paidAt)}` : ''}
                    </span>
                  </span>
                  <span className={styles.total}>{formatMoney(order.total)}</span>
                  <ArrowRightIcon width="20" height="20" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>
            Хийх захиалга алга. Шинэ захиалга төлөгдмөгц энд гарч ирнэ.
          </p>
        )}
        {stats.activeTotal > stats.activeOrders.length ? (
          <Link href="/admin/collections/orders" className={styles.more}>
            Бүх захиалгыг харах
          </Link>
        ) : null}
      </section>

      <div className={styles.columns}>
        <section>
          <h2>Сүүлийн 7 хоногийн борлуулалт</h2>
          <p className={styles.salesTotal}>{formatMoney(stats.salesTotal)}</p>
          <ol className={styles.bars}>
            {stats.sales.map((day) => (
              <li key={day.date.toISOString()}>
                <span className={styles.srOnly}>{formatMoney(day.total)}</span>
                <span className={styles.track} title={formatMoney(day.total)}>
                  <span style={{ height: `${Math.round((day.total / maxSales) * 100)}%` }} />
                </span>
                {weekday(day.date)}
              </li>
            ))}
          </ol>
        </section>

        {stats.lowStock.length > 0 ? (
          <section>
            <h2>Дуусаж буй машин</h2>
            <ul className={styles.stock}>
              {stats.lowStock.map((product) => (
                <li key={product.id}>
                  <Link href={`/admin/collections/products/${product.id}`}>{product.title}</Link>
                  <span className={product.stock > 0 ? undefined : styles.soldOut}>
                    {product.stock > 0 ? `${product.stock} ш үлдсэн` : 'Дууссан'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  )
}
