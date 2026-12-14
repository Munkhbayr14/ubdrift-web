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

export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUSES.find((option) => option.value === status)!.label
}

/**
 * Admin төлөв солих дүрэм. Солих боломжгүй бол шалтгааныг буцаана.
 *  - pending_payment → paid (бэлэн, дансаар авсан) эсвэл cancelled
 *  - paid ⇄ preparing ⇄ shipped ⇄ delivered: чөлөөтэй (андуурч дарснаа буцаана), эсвэл cancelled
 *  - Төлбөр орсон захиалга pending_payment руу буцахгүй, cancelled нь эцсийн төлөв
 */
export function statusChangeError(from: OrderStatus, to: OrderStatus): string | null {
  if (from === to) return null
  if (from === 'cancelled') return 'Цуцалсан захиалгын төлвийг солих боломжгүй.'
  if (to === 'pending_payment') {
    return `Захиалга аль хэдийн “${orderStatusLabel(from)}” болсон байна. Хуудсаа дахин ачаална уу.`
  }
  if (from === 'pending_payment' && to !== 'paid' && to !== 'cancelled') {
    return 'Төлбөр ороогүй байна. Төлбөрөө өөр аргаар авсан бол эхлээд “Төлөгдсөн” болгоно уу.'
  }
  return null
}

type OrderStep = {
  /** Одоо хийх ажил, admin-ы үгээр */
  task: string
  to: OrderStatus
  /** Товчны текст */
  action: string
}

/** Захиалга дээр admin дараа нь юу хийх вэ. Дууссан, цуцалсан захиалгад null. */
export function nextOrderStep(status: OrderStatus, isPickup: boolean): OrderStep | null {
  switch (status) {
    case 'pending_payment':
      return { task: 'Төлбөр хүлээж байна', to: 'paid', action: 'Төлбөрийг гараар авсан' }
    case 'paid':
      return { task: 'Бараагаа бэлдэнэ', to: 'preparing', action: 'Бэлтгэж эхлэх' }
    case 'preparing':
      return isPickup
        ? { task: 'Ирж авахыг хүлээнэ', to: 'delivered', action: 'Захиалагч авсан' }
        : { task: 'Хүргэлтэд гаргана', to: 'shipped', action: 'Хүргэлтэд гаргасан' }
    case 'shipped':
      return { task: 'Хүргэгдсэнийг батлана', to: 'delivered', action: 'Хүргэгдсэн' }
    default:
      return null
  }
}

/** Андуурч дарсан алхмыг буцаах төлөв. Төлбөр, цуцлалт буцахгүй. */
export function previousOrderStatus(status: OrderStatus, isPickup: boolean): OrderStatus | null {
  if (status === 'preparing') return 'paid'
  if (status === 'shipped') return 'preparing'
  if (status === 'delivered') return isPickup ? 'preparing' : 'shipped'
  return null
}
