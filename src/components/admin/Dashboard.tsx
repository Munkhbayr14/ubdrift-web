import Link from 'next/link'
import type { ServerProps } from 'payload'

import { formatMoney } from '@/lib/format'
import { getDashboardStats } from '@/lib/orders/stats'

import styles from './Dashboard.module.css'

const QUICK_LINKS = [
  { label: 'Машин нэмэх', href: '/admin/collections/products/create' },
  { label: 'Баннер нэмэх', href: '/admin/collections/banners/create' },
  { label: 'Сэтгэгдэл нэмэх', href: '/admin/collections/testimonials/create' },
  { label: 'Хямдрал нэмэх', href: '/admin/collections/discounts/create' },
  { label: 'Нүүр хуудасны хэсгүүд', href: '/admin/globals/home-page' },
  { label: 'Утас, хаяг, хүргэлт', href: '/admin/globals/site-settings' },
]

const weekday = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Ulaanbaatar',
  month: '2-digit',
  day: '2-digit',
})

function statusHref(status: string): string {
  return `/admin/collections/orders?where[or][0][and][0][status][equals]=${status}`
}

/** Admin-ий нүүр: захиалгын тоо, 7 хоногийн борлуулалт, түгээмэл үйлдлүүд. */
export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null
  const stats = await getDashboardStats(payload)
  const maxSales = Math.max(1, ...stats.sales.map((day) => day.total))

  return (
    <div className={styles.dashboard}>
      <div className={styles.stats}>
        <Link
          href={`/admin/collections/orders?where[or][0][and][0][createdAt][greater_than_equal]=${stats.today.toISOString()}`}
          className={styles.card}
        >
          <span className={styles.label}>Өнөөдрийн захиалга</span>
          <span className={styles.value}>{stats.todayOrders}</span>
        </Link>
        <Link href={statusHref('paid')} className={styles.card}>
          <span className={styles.label}>Бэлтгэх (төлөгдсөн)</span>
          <span className={styles.value}>{stats.toPrepare}</span>
        </Link>
        <Link href={statusHref('pending_payment')} className={styles.card}>
          <span className={styles.label}>Төлбөр хүлээгдэж буй</span>
          <span className={styles.value}>{stats.pending}</span>
        </Link>
        <div className={styles.card}>
          <span className={styles.label}>Сүүлийн 7 хоногийн борлуулалт</span>
          <span className={styles.value}>{formatMoney(stats.salesTotal)}</span>
          <ol className={styles.bars}>
            {stats.sales.map((day) => {
              const label = `${weekday.format(day.date).replace('/', '.')}: ${formatMoney(day.total)}`
              return (
                <li key={day.date.toISOString()} title={label}>
                  <span
                    className={styles.bar}
                    style={{ height: `${Math.round((day.total / maxSales) * 100)}%` }}
                  />
                  <span className={styles.srOnly}>{label}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      <div className={styles.columns}>
        <section>
          <h2 className={styles.heading}>Түргэн үйлдэл</h2>
          <ul className={styles.links}>
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
            <li>
              <a href="/" target="_blank" rel="noreferrer">
                Сайтыг нээх ↗
              </a>
            </li>
          </ul>
        </section>

        {stats.lowStock.length > 0 ? (
          <section>
            <h2 className={styles.heading}>Үлдэгдэл багатай машин</h2>
            <ul className={styles.stock}>
              {stats.lowStock.map((product) => (
                <li key={product.id}>
                  <Link href={`/admin/collections/products/${product.id}`}>{product.title}</Link>
                  <span>{product.stock > 0 ? `${product.stock} ширхэг` : 'Дууссан'}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  )
}
