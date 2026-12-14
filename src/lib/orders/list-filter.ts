import type { Where } from 'payload'

import { ORDER_STATUSES, type OrderStatus } from './status'

/*
 * Admin захиалгын жагсаалтын түргэн шүүлтүүр ↔ Payload-ийн `where` (цэвэр функц, тестлэгдэнэ).
 * Огноо нь Улаанбаатарын өдрөөр (UTC+8, зуны цаггүй), "YYYY-MM-DD" хэлбэртэй.
 */

export type OrderListFilter = { status: OrderStatus | null; from: string; to: string }

const DAY_MS = 24 * 60 * 60 * 1000
const UB_OFFSET_MS = 8 * 60 * 60 * 1000

const startOfDay = (date: string, addDays = 0) =>
  new Date(new Date(`${date}T00:00:00+08:00`).getTime() + addDays * DAY_MS).toISOString()

const toUbDate = (iso: string, offsetMs = 0) =>
  new Date(new Date(iso).getTime() + UB_OFFSET_MS + offsetMs).toISOString().slice(0, 10)

/** Payload-ийн өөрийн шүүлтүүрийн цонх уншиж чадах or → and хэлбэр */
export function toOrderWhere({ status, from, to }: OrderListFilter): Where {
  const and: Where[] = []
  if (status) and.push({ status: { equals: status } })
  if (from) and.push({ createdAt: { greater_than_equal: startOfDay(from) } })
  if (to) and.push({ createdAt: { less_than: startOfDay(to, 1) } })
  return and.length > 0 ? { or: [{ and }] } : {}
}

export function parseOrderWhere(where: Where | undefined): OrderListFilter {
  const filter: OrderListFilter = { status: null, from: '', to: '' }
  const conditions = where?.or?.[0]?.and ?? []
  for (const condition of conditions) {
    const status = (condition.status as { equals?: unknown } | undefined)?.equals
    if (ORDER_STATUSES.some((option) => option.value === status)) {
      filter.status = status as OrderStatus
    }
    const createdAt = condition.createdAt as
      { greater_than_equal?: string; less_than?: string } | undefined
    if (createdAt?.greater_than_equal) filter.from = toUbDate(createdAt.greater_than_equal)
    if (createdAt?.less_than) filter.to = toUbDate(createdAt.less_than, -1)
  }
  return filter
}
