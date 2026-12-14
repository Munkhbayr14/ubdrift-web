import type { Payload } from 'payload'

import { PAID_STATUSES, type OrderStatus } from './status'

/** Asia/Ulaanbaatar: UTC+8, зуны цаг хэрэглэдэггүй */
const UB_OFFSET_MS = 8 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

/** `now`-ийг агуулсан өдрийн 00:00 (Улаанбаатарын цагаар), UTC мөчөөр */
export function startOfUbDay(now: Date): Date {
  return new Date(Math.floor((now.getTime() + UB_OFFSET_MS) / DAY_MS) * DAY_MS - UB_OFFSET_MS)
}

export type DailySales = { date: Date; total: number }

/** Сүүлийн `days` хоногийн (өнөөдрийг оруулаад) өдөр тутмын борлуулалт, хуучнаас шинэ рүү */
export function groupSalesByDay(
  orders: readonly { paidAt?: string | null; total: number }[],
  now: Date,
  days: number,
): DailySales[] {
  const first = startOfUbDay(now).getTime() - (days - 1) * DAY_MS
  const result = Array.from({ length: days }, (_, i) => ({
    date: new Date(first + i * DAY_MS),
    total: 0,
  }))
  for (const order of orders) {
    if (!order.paidAt) continue
    const day = result[Math.floor((new Date(order.paidAt).getTime() - first) / DAY_MS)]
    if (day) day.total += order.total
  }
  return result
}

/** Үүнээс цөөн үлдсэн машиныг admin-д анхааруулна */
export const LOW_STOCK_LIMIT = 3
const SALES_DAYS = 7
const ACTIVE_ORDERS_LIMIT = 8

/** Мөнгө нь орсон, admin-ы ажил хүлээж буй захиалгууд */
const ACTIVE_STATUSES = ['paid', 'preparing', 'shipped'] satisfies OrderStatus[]

/** Admin нүүрний өгөгдөл */
export async function getDashboardStats(payload: Payload, now: Date = new Date()) {
  const today = startOfUbDay(now)
  const salesFrom = new Date(today.getTime() - (SALES_DAYS - 1) * DAY_MS)
  const countByStatus = async (status: OrderStatus) => {
    const { totalDocs } = await payload.count({
      collection: 'orders',
      where: { status: { equals: status } },
    })
    return { status, count: totalDocs }
  }

  const [statusCounts, activeOrders, paidOrders, lowStock] = await Promise.all([
    Promise.all((['pending_payment', ...ACTIVE_STATUSES] as const).map(countByStatus)),
    payload.find({
      collection: 'orders',
      where: { status: { in: ACTIVE_STATUSES } },
      select: {
        orderNumber: true,
        status: true,
        total: true,
        customer: { name: true, phone: true },
        deliveryMethod: true,
        paidAt: true,
      },
      // Хамгийн удаан хүлээсэн нь эхэнд
      sort: 'paidAt',
      depth: 0,
      limit: ACTIVE_ORDERS_LIMIT,
    }),
    payload.find({
      collection: 'orders',
      where: {
        and: [
          { status: { in: PAID_STATUSES } },
          { paidAt: { greater_than_equal: salesFrom.toISOString() } },
        ],
      },
      select: { paidAt: true, total: true },
      depth: 0,
      pagination: false,
    }),
    payload.find({
      collection: 'products',
      where: {
        and: [{ status: { equals: 'published' } }, { stock: { less_than_equal: LOW_STOCK_LIMIT } }],
      },
      select: { title: true, stock: true },
      sort: 'stock',
      depth: 0,
      limit: 6,
    }),
  ])

  const sales = groupSalesByDay(paidOrders.docs, now, SALES_DAYS)
  return {
    statusCounts,
    activeOrders: activeOrders.docs,
    activeTotal: activeOrders.totalDocs,
    sales,
    salesTotal: sales.reduce((sum, day) => sum + day.total, 0),
    lowStock: lowStock.docs,
  }
}

export type SetupTask = { label: string; hint: string; href: string; done: boolean }

/** Дэлгүүр зарж эхлэхэд хэрэгтэй тохиргоо. Бүгд хийгдсэн бол admin нүүрэнд харагдахгүй. */
export async function getSetupTasks(payload: Payload): Promise<SetupTask[]> {
  const published = { status: { equals: 'published' } }
  const [settings, products, banners] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.count({ collection: 'products', where: published }),
    payload.count({ collection: 'banners', where: { isActive: { equals: true } } }),
  ])
  const { delivery } = settings
  const settingsHref = '/admin/globals/site-settings'

  return [
    {
      label: 'Машин нэмэх',
      hint: 'Зураг, үнэ, үлдэгдлээ оруулаад "Сайтад харагдана" болгоно',
      href: '/admin/collections/products/create',
      done: products.totalDocs > 0,
    },
    {
      label: 'Нүүр хуудасны баннер тавих',
      hint: 'Сайтын хамгийн дээд талын том зураг эсвэл видео',
      href: '/admin/collections/banners/create',
      done: banners.totalDocs > 0,
    },
    {
      label: 'Утас, хаягаа оруулах',
      hint: 'Захиалагч холбогдох утас сайтын доод хэсэгт гарна',
      href: settingsHref,
      done: Boolean(settings.phone && settings.address),
    },
    {
      label: 'Хүргэлтийн үнэ тохируулах',
      hint: 'Одоогоор 0₮: захиалагчид хүргэлт үнэгүй гэж харагдана',
      href: settingsHref,
      done: Boolean(
        delivery?.flatFee || delivery?.countrysideFee || delivery?.mode === 'per_district',
      ),
    },
    {
      label: 'Захиалгын мэдэгдэл авах имэйл',
      hint: 'Захиалга төлөгдөх бүрт энэ хаяг руу мэдэгдэнэ',
      href: settingsHref,
      done: Boolean(settings.orderEmail),
    },
  ]
}
