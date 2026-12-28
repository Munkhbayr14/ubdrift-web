import type { Order } from '@/payload-types'

import { formatDateTime, formatMoney, formatPhone } from '../../format'
import { deliveryMethodLabel, formatOrderAddress } from '../delivery'

/*
 * Төлбөр амжилттай болсны имэйлүүд (цэвэр функц, тестлэгдэнэ).
 * Имэйл програмууд <style>, flex дэмждэггүй тул хүснэгт + inline style.
 * Захиалагчийн бичсэн бүх текстийг escape хийнэ.
 */

export type EmailContent = { subject: string; html: string }

export type PaidEmailInput = {
  order: Order
  shopName: string
  shopPhone: string | null
  /** "https://ubdrift.mn" */
  origin: string
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ENTITIES[char])
}

const CELL = 'padding:8px 0;border-bottom:1px solid #e4e5e8;vertical-align:top'
const MUTED = 'color:#5c616b'

function row(label: string, value: string, strong = false): string {
  const weight = strong ? 'font-size:18px;font-weight:700' : ''
  return `<tr><td style="${CELL};${strong ? weight : MUTED}">${escapeHtml(label)}</td><td align="right" style="${CELL};${weight};white-space:nowrap">${escapeHtml(value)}</td></tr>`
}

function table(rows: string[]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 24px">${rows.join('')}</table>`
}

function itemsTable(order: Order): string {
  return table([
    ...order.items.map((item) =>
      row(
        `${item.title}${item.scale ? ` (${item.scale})` : ''} × ${item.qty}`,
        formatMoney(item.discountedUnitPrice * item.qty),
      ),
    ),
    row('Хүргэлт', order.deliveryFee > 0 ? formatMoney(order.deliveryFee) : 'Үнэгүй'),
    row('Нийт', formatMoney(order.total), true),
  ])
}

function details(entries: [label: string, value: string | null | undefined][]): string {
  return entries
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<p style="margin:0 0 8px"><span style="${MUTED}">${escapeHtml(label)}:</span> ${escapeHtml(value!).replace(/\n/g, '<br>')}</p>`,
    )
    .join('')
}

function button(label: string, href: string): string {
  return `<p style="margin:24px 0 0"><a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 22px;border-radius:8px;background:#c6ff3d;color:#0b0c0e;font-weight:700;text-decoration:none">${escapeHtml(label)}</a></p>`
}

function page(shopName: string, heading: string, body: string): string {
  return `<!doctype html>
<html lang="mn">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:24px 12px;background:#f3f4f5;color:#0b0c0e;font:16px/1.5 Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px"><tr><td style="padding:28px 24px">
<p style="margin:0 0 20px;font-weight:700">${escapeHtml(shopName)}</p>
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.25">${escapeHtml(heading)}</h1>
${body}
</td></tr></table>
</td></tr></table>
</body>
</html>`
}

/** Захиалагчид: баталгаажуулалт */
export function customerPaidEmail(input: PaidEmailInput): EmailContent {
  const { order, shopName, shopPhone, origin } = input
  const statusUrl = `${origin}/order/${order.orderNumber}?phone=${order.customer.phone}`
  const next =
    order.deliveryMethod === 'pickup'
      ? 'Захиалгыг бэлдээд тантай утсаар холбогдоно.'
      : 'Захиалгыг бэлдээд хүргэлтийн өмнө тантай утсаар холбогдоно.'

  return {
    subject: `${order.orderNumber} захиалгын төлбөр амжилттай`,
    html: page(
      shopName,
      'Төлбөр амжилттай',
      `<p style="margin:0 0 24px">Сайн байна уу, ${escapeHtml(order.customer.name)}. Таны төлбөрийг хүлээн авлаа. ${next}</p>` +
        itemsTable(order) +
        details([
          ['Захиалгын дугаар', order.orderNumber],
          ['Хүргэлтийн төрөл', deliveryMethodLabel(order.deliveryMethod)],
          ['Хаяг', formatOrderAddress(order.customer)],
          ['Лавлах утас', shopPhone ? formatPhone(shopPhone) : null],
        ]) +
        button('Захиалгын төлөв харах', statusUrl),
    ),
  }
}

/** Дэлгүүрт: бэлтгэж хүргэхэд хэрэгтэй бүх мэдээлэл */
export function adminPaidEmail({ order, shopName, origin }: PaidEmailInput): EmailContent {
  return {
    subject: `Шинэ захиалга ${order.orderNumber}: ${formatMoney(order.total)}`,
    html: page(
      shopName,
      'Шинэ төлөгдсөн захиалга',
      itemsTable(order) +
        details([
          ['Захиалгын дугаар', order.orderNumber],
          ['Төлсөн', order.paidAt ? formatDateTime(order.paidAt) : null],
          ['Нэр', order.customer.name],
          ['Утас', formatPhone(order.customer.phone)],
          ['Имэйл', order.customer.email],
          ['Хүргэлтийн төрөл', deliveryMethodLabel(order.deliveryMethod)],
          ['Хаяг', formatOrderAddress(order.customer)],
          ['Тэмдэглэл', order.customer.note],
        ]) +
        button('Admin дээр нээх', `${origin}/admin/collections/orders/${order.id}`),
    ),
  }
}

/** Дэлгүүрт: төлбөр хүлээгээгүй захиалгад мөнгө орсон, буцаах эсэхийг хүн шийднэ */
export function adminExtraPaymentEmail({
  order,
  shopName,
  origin,
  paidAmount,
}: Pick<PaidEmailInput, 'order' | 'shopName' | 'origin'> & { paidAmount: number }): EmailContent {
  const isCancelled = order.status === 'cancelled'
  return {
    subject: `Анхаар: ${order.orderNumber} захиалгад ${formatMoney(paidAmount)} орлоо`,
    html: page(
      shopName,
      isCancelled ? 'Цуцалсан захиалгад төлбөр орлоо' : 'Захиалга давхар төлөгдсөн байж магадгүй',
      `<p style="margin:0 0 24px">${
        isCancelled
          ? 'Захиалагчтай холбогдож мөнгийг нь буцаана уу.'
          : 'Та энэ захиалгыг гараар төлөгдсөн болгосон. Дараа нь QPay-ээр бас мөнгө орлоо. Давхар төлсөн бол буцаана уу.'
      }</p>` +
        details([
          ['Захиалгын дугаар', order.orderNumber],
          ['QPay-ээр орсон', formatMoney(paidAmount)],
          ['Нэр', order.customer.name],
          ['Утас', formatPhone(order.customer.phone)],
        ]) +
        button('Admin дээр нээх', `${origin}/admin/collections/orders/${order.id}`),
    ),
  }
}
