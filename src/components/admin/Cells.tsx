import Link from 'next/link'
import type { DefaultServerCellComponentProps } from 'payload'

import { isActiveNow } from '@/fields/activeWindow'
import { formatMoney, formatPhone } from '@/lib/format'
import { resizedImageUrl } from '@/lib/image-loader'
import { LOW_STOCK_LIMIT } from '@/lib/orders/stats'
import { REVIEW_STATUSES, type ReviewStatus } from '@/lib/reviews/status'
import type { Banner, Discount, Order, Product } from '@/payload-types'

import styles from './Cells.module.css'

/* Admin жагсаалтын нүднүүд: түүхий утгын оронд хүн шууд ойлгох хэлбэр */

/** Машины зураг + нэр */
export async function ProductCell({ rowData, payload }: DefaultServerCellComponentProps) {
  const product = rowData as Product
  const firstImage = product.images?.[0]
  const image =
    typeof firstImage === 'number'
      ? await payload.findByID({
          collection: 'media',
          id: firstImage,
          select: { url: true, filename: true },
          depth: 0,
          disableErrors: true,
        })
      : firstImage
  return (
    <Link
      href={`/admin/collections/products/${product.id}`}
      prefetch={false}
      className={styles.product}
    >
      {image?.url ? (
        // eslint-disable-next-line @next/next/no-img-element -- жижиг, бэлэн хэмжээтэй зураг
        <img src={resizedImageUrl(image.url, 320)} alt="" width={48} height={48} loading="lazy" />
      ) : (
        <span className={styles.noImage} />
      )}
      {product.title}
    </Link>
  )
}

export function StockCell({ cellData }: DefaultServerCellComponentProps) {
  const stock = Number(cellData ?? 0)
  if (stock === 0) return <span className={`${styles.badge} ${styles.bad}`}>Дууссан</span>
  return (
    <span className={stock <= LOW_STOCK_LIMIT ? `${styles.badge} ${styles.warn}` : undefined}>
      {stock} ш
    </span>
  )
}

export function ProductStatusCell({ cellData }: DefaultServerCellComponentProps) {
  return cellData === 'published' ? (
    <span className={`${styles.badge} ${styles.good}`}>Сайтад байгаа</span>
  ) : (
    <span className={`${styles.badge} ${styles.off}`}>Нуусан</span>
  )
}

const REVIEW_STATUS_CLASSES: Record<ReviewStatus, string> = {
  new: styles.warn,
  published: styles.good,
  hidden: styles.off,
}

export function ReviewStatusCell({ cellData }: DefaultServerCellComponentProps) {
  const status = REVIEW_STATUSES.find((option) => option.value === cellData)
  if (!status) return null
  return (
    <span className={`${styles.badge} ${REVIEW_STATUS_CLASSES[status.value]}`}>{status.label}</span>
  )
}

/** Баннер, хямдрал одоо сайтад харагдаж байгаа эсэх (унтраалга + эхлэх, дуусах хугацаа) */
export function ActiveCell({ rowData }: DefaultServerCellComponentProps) {
  const item = rowData as Banner | Discount
  if (isActiveNow(item)) {
    return <span className={`${styles.badge} ${styles.good}`}>Одоо идэвхтэй</span>
  }
  if (!item.isActive) return <span className={`${styles.badge} ${styles.off}`}>Унтраалттай</span>
  return item.startsAt && new Date(item.startsAt) > new Date() ? (
    <span className={`${styles.badge} ${styles.warn}`}>Эхлээгүй</span>
  ) : (
    <span className={`${styles.badge} ${styles.off}`}>Хугацаа дууссан</span>
  )
}

export function DiscountValueCell({ rowData }: DefaultServerCellComponentProps) {
  const { type, value } = rowData as Discount
  return <strong>{type === 'percent' ? `${value}%` : formatMoney(value)}</strong>
}

/** Захиалагчийн нэр, утас нэг нүдэнд */
export function CustomerCell({ rowData }: DefaultServerCellComponentProps) {
  const { customer } = rowData as Order
  return (
    <span className={styles.stacked}>
      {customer.name}
      <span>{formatPhone(customer.phone)}</span>
    </span>
  )
}

export function OrderItemsCell({ rowData }: DefaultServerCellComponentProps) {
  const { items } = rowData as Order
  return (
    <span className={styles.stacked}>
      {items.map((item) => (
        <span key={item.id ?? item.productId}>
          {item.title} × {item.qty}
        </span>
      ))}
    </span>
  )
}
