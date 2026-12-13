import type { DefaultServerCellComponentProps } from 'payload'

import { ORDER_STATUSES, type OrderStatus } from '@/lib/orders/status'

import styles from './OrderStatusCell.module.css'

/** Захиалгын жагсаалт дахь өнгөт төлөв */
export function OrderStatusCell({ cellData }: DefaultServerCellComponentProps) {
  const status = ORDER_STATUSES.find((option) => option.value === (cellData as OrderStatus))
  if (!status) return null
  return <span className={`${styles.badge} ${styles[status.value]}`}>{status.label}</span>
}
