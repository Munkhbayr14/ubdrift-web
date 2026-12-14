import { isValidPhone } from './phone'

const moneyFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** 1250000 → "1,250,000" */
export function formatAmount(amount: number): string {
  return moneyFormatter.format(amount)
}

/** MNT бүхэл дүнг харуулна: 1250000 → "1,250,000₮" */
export function formatMoney(amount: number): string {
  return `${formatAmount(amount)}₮`
}

/** 8 оронтой утсыг уншихад амар болгоно: "99112233" → "9911 2233" */
export function formatPhone(phone: string): string {
  return isValidPhone(phone) ? `${phone.slice(0, 4)} ${phone.slice(4)}` : phone
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** ISO огноо → "2026.12.11 18:30" (Улаанбаатарын цагаар) */
export function formatDateTime(iso: string): string {
  const parts = Object.fromEntries(
    dateTimeFormatter.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  )
  return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}`
}
