import { isValidPhone } from './phone'

const moneyFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** MNT бүхэл дүнг харуулна: 1250000 → "1,250,000₮" */
export function formatMoney(amount: number): string {
  return `${moneyFormatter.format(amount)}₮`
}

/** 8 оронтой утсыг уншихад амар болгоно: "99112233" → "9911 2233" */
export function formatPhone(phone: string): string {
  return isValidPhone(phone) ? `${phone.slice(0, 4)} ${phone.slice(4)}` : phone
}
