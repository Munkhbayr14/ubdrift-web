/** Захиалгын төлвүүд (Orders collection, admin badge, хянах самбар) */
export const ORDER_STATUSES = [
  { label: 'Төлбөр хүлээгдэж буй', value: 'pending_payment' },
  { label: 'Төлөгдсөн', value: 'paid' },
  { label: 'Бэлтгэж буй', value: 'preparing' },
  { label: 'Илгээсэн', value: 'shipped' },
  { label: 'Хүргэгдсэн', value: 'delivered' },
  { label: 'Цуцалсан', value: 'cancelled' },
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]['value']

/** Төлбөр нь орсон (борлуулалтад тооцох) төлвүүд */
export const PAID_STATUSES: OrderStatus[] = ['paid', 'preparing', 'shipped', 'delivered']
