import type { DefaultServerCellComponentProps } from 'payload'

import { orderStatusLabel, type OrderStatus } from '@/lib/orders/status'

import styles from './OrderStatusCell.module.css'

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`${styles.badge} ${styles[status]}`}>{orderStatusLabel(status)}</span>
}

/** Захиалгын жагсаалт дахь өнгөт төлөв */
export function OrderStatusCell({ cellData }: DefaultServerCellComponentProps) {
  return cellData ? <OrderStatusBadge status={cellData as OrderStatus} /> : null
}
