import { QrIcon, TruckIcon } from '@/components/ui/icons'
import { formatMoney } from '@/lib/format'
import type { SiteSetting } from '@/payload-types'

function feeText(fee: number): string {
  return fee > 0 ? formatMoney(fee) : 'үнэгүй'
}

/** Хүргэлтийн төлбөрийн товч тайлбар (SiteSettings → Хүргэлт). */
function deliveryLines(delivery: SiteSetting['delivery']): string[] {
  if (!delivery) return []
  const lines: string[] = []

  if (delivery.mode === 'per_district') {
    const fees = (delivery.districtFees ?? []).map((row) => row.fee)
    if (fees.length > 0) {
      const min = Math.min(...fees)
      const max = Math.max(...fees)
      lines.push(
        min === max
          ? `Улаанбаатар: ${feeText(min)}`
          : `Улаанбаатар: дүүргээс хамаарч ${formatMoney(min)}–${formatMoney(max)}`,
      )
    }
  } else {
    lines.push(`Улаанбаатар: ${feeText(delivery.flatFee ?? 0)}`)
  }

  if (delivery.countrysideFee) lines.push(`Орон нутаг: ${formatMoney(delivery.countrysideFee)}`)
  if (delivery.freeShippingThreshold) {
    lines.push(`${formatMoney(delivery.freeShippingThreshold)}-өөс дээш захиалгад хүргэлт үнэгүй`)
  }
  return lines
}

export function DeliveryInfo({ delivery }: { delivery: SiteSetting['delivery'] }) {
  const lines = deliveryLines(delivery)

  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface text-sm">
      {lines.length > 0 ? (
        <li className="flex gap-3 p-4">
          <TruckIcon className="size-5 shrink-0 text-accent-ink" />
          <div>
            <p className="font-semibold">Хүргэлт</p>
            <ul className="mt-1 flex flex-col gap-0.5 text-fg-muted">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </li>
      ) : null}
      <li className="flex gap-3 p-4">
        <QrIcon className="size-5 shrink-0 text-accent-ink" />
        <div>
          <p className="font-semibold">QPay-ээр төлнө</p>
          <p className="mt-1 text-fg-muted">Банкны аппаараа QR код уншуулж төлнө.</p>
        </div>
      </li>
    </ul>
  )
}
