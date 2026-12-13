/*
 * Төлбөр хүлээж буй захиалгын дугаар (localStorage). Амжилтын хуудас сагсыг ЗӨВХӨН энэ дугаар
 * таарвал хоосолно: хуучин захиалгын холбоосыг дахин нээхэд шинэ сагс устахгүй.
 */
const PENDING_ORDER_KEY = 'ubdrift-pending-order'

export function rememberPendingOrder(orderNumber: string): void {
  try {
    window.localStorage.setItem(PENDING_ORDER_KEY, orderNumber)
  } catch {
    // Хадгалж чадахгүй бол сагс хэвээр үлдэнэ (захиалгад нөлөөгүй)
  }
}

/** @returns энэ захиалгыг яг энэ төхөөрөмжөөс хийсэн эсэх. Нэг удаа л true буцаана. */
export function consumePendingOrder(orderNumber: string): boolean {
  try {
    if (window.localStorage.getItem(PENDING_ORDER_KEY) !== orderNumber) return false
    window.localStorage.removeItem(PENDING_ORDER_KEY)
    return true
  } catch {
    return false
  }
}
