import Link from 'next/link'
import type { ServerProps } from 'payload'

import { ArrowRightIcon, CheckIcon, PlusIcon } from '@/components/ui/icons'
import { formatDateTime, formatMoney, formatPhone } from '@/lib/format'
import { getDashboardStats } from '@/lib/orders/stats'
import { nextOrderStep, orderStatusLabel } from '@/lib/orders/status'
import { getSetupTasks } from '@/lib/setup-tasks'
import { DEFAULT_SHOP_NAME } from '@/lib/shop-name'

import { confirmFreeDelivery } from './actions'
import styles from './Dashboard.module.css'
import { OrderStatusBadge } from './OrderStatusCell'
import { SiteMap } from './SiteMap'

const WEEKDAYS = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя']
const UB_OFFSET_MS = 8 * 60 * 60 * 1000

/** Улаанбаатарын өдрөөр */
const weekday = (date: Date) => WEEKDAYS[new Date(date.getTime() + UB_OFFSET_MS).getUTCDay()]

const statusHref = (status: string) =>
  `/admin/collections/orders?where[or][0][and][0][status][equals]=${status}`

/** Admin-ы нүүр: одоо юу хийх вэ (захиалга), дутуу тохиргоо, сайтаа өөрчлөх зураглал, борлуулалт. */
export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null
  const [stats, setup, settings] = await Promise.all([
    getDashboardStats(payload),
    getSetupTasks(payload),
    payload.findGlobal({ slug: 'site-settings', depth: 0, select: { shopName: true } }),
  ])
  const shopName = settings.shopName || DEFAULT_SHOP_NAME
  const doneCount = setup.filter((task) => task.done).length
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

      {doneCount < setup.length ? (
        <section className={styles.setup}>
          <header>
            <h2>Дэлгүүрээ бэлэн болгох</h2>
            <p>
              {setup.length} алхмаас {doneCount} хийгдсэн. Бүгдийг хиймэгц энэ хэсэг алга болно.
            </p>
            <progress max={setup.length} value={doneCount} aria-label="Бэлтгэлийн явц" />
          </header>
          <ul>
            {setup.map((task) =>
              task.done ? (
                <li key={task.id} className={styles.done}>
                  <span className={styles.check}>
                    <CheckIcon width="14" height="14" strokeWidth={3} />
                  </span>
                  {task.label}
                  <span className={styles.srOnly}>: хийгдсэн</span>
                </li>
              ) : (
                <li key={task.id}>
                  <span className={styles.check} />
                  <Link href={task.href}>
                    <span>
                      <strong>{task.label}</strong>
                      {task.hint}
                    </span>
                    <ArrowRightIcon width="20" height="20" />
                  </Link>
                  {task.id === 'delivery' ? (
                    <form action={confirmFreeDelivery}>
                      <button type="submit" className={styles.confirm}>
                        Хүргэлт үнэгүй
                      </button>
                    </form>
                  ) : null}
                </li>
              ),
            )}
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

      <SiteMap shopName={shopName} />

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
