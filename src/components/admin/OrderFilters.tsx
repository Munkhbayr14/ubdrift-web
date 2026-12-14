'use client'

import { useListQuery } from '@payloadcms/ui'

import { parseOrderWhere, toOrderWhere, type OrderListFilter } from '@/lib/orders/list-filter'
import { ORDER_STATUSES } from '@/lib/orders/status'

import styles from './OrderFilters.module.css'

const STATUS_OPTIONS = [{ label: 'Бүгд', value: null }, ...ORDER_STATUSES]

/** Захиалгын жагсаалтын дээрх түргэн шүүлтүүр: төлөв, огноо */
export function OrderFilters() {
  const { handleWhereChange, query } = useListQuery()
  const filter = parseOrderWhere(query.where)

  const apply = (change: Partial<OrderListFilter>) => {
    void handleWhereChange?.(toOrderWhere({ ...filter, ...change }))
  }

  return (
    <div className={styles.filters}>
      <div className={styles.statuses} role="group" aria-label="Төлөвөөр шүүх">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={filter.status === option.value}
            onClick={() => apply({ status: option.value })}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className={styles.dates}>
        <label>
          Эхлэх огноо
          <input
            type="date"
            value={filter.from}
            max={filter.to || undefined}
            onChange={(event) => apply({ from: event.target.value })}
          />
        </label>
        <label>
          Дуусах огноо
          <input
            type="date"
            value={filter.to}
            min={filter.from || undefined}
            onChange={(event) => apply({ to: event.target.value })}
          />
        </label>
      </div>
    </div>
  )
}
