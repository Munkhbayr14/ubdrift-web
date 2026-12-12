import type { QPayPaymentCheck } from '../qpay/client'

export type PaymentSummary = {
  /** PAID төлөвтэй, MNT төлөлтүүдийн нийлбэр */
  paidAmount: number
  /** Нийлбэр захиалгын дүнд хүрсэн эсэх */
  isPaid: boolean
}

/** payment/check-ийн хариуг захиалгын дүнтэй тулгана (цэвэр функц, тестлэгдэнэ). */
export function summarizePayment(check: QPayPaymentCheck, expectedAmount: number): PaymentSummary {
  const paidAmount = (check.rows ?? [])
    .filter(
      (row) =>
        row.payment_status === 'PAID' && (!row.payment_currency || row.payment_currency === 'MNT'),
    )
    .reduce((sum, row) => sum + Math.round(Number(row.payment_amount) || 0), 0)

  return { paidAmount, isPaid: expectedAmount > 0 && paidAmount >= expectedAmount }
}
