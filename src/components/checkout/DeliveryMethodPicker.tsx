import { cn } from '@/lib/cn'
import { formatMoney } from '@/lib/format'
import {
  DELIVERY_METHODS,
  resolveDeliveryFee,
  type DeliveryMethod,
  type DeliverySettings,
} from '@/lib/pricing'

type DeliveryMethodPickerProps = {
  value: DeliveryMethod | ''
  onChange: (method: DeliveryMethod) => void
  settings: DeliverySettings
  district: string
  subtotal: number
  error?: string
}

/** Хүргэлтийн төрөл: native radio + картаар. Үнэ нь SiteSettings-ээс. */
export function DeliveryMethodPicker({
  value,
  onChange,
  settings,
  district,
  subtotal,
  error,
}: DeliveryMethodPickerProps) {
  const feeLabel = (method: DeliveryMethod): string => {
    const delivery = resolveDeliveryFee(settings, method, district || null, subtotal)
    if (delivery) return delivery.fee > 0 ? formatMoney(delivery.fee) : 'Үнэгүй'
    return district ? 'Хүргэхгүй' : 'Дүүргээс хамаарна'
  }

  return (
    <fieldset aria-describedby={error ? 'delivery-method-error' : undefined}>
      <legend className="mb-3 text-sm font-semibold">Хүргэлтийн төрөл</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {DELIVERY_METHODS.map((method) => (
          <label
            key={method.value}
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-ink',
              value === method.value
                ? 'border-accent-ink bg-accent/15'
                : 'border-line-strong hover:border-fg-muted',
            )}
          >
            <input
              type="radio"
              name="deliveryMethod"
              value={method.value}
              checked={value === method.value}
              onChange={() => onChange(method.value)}
              className="mt-0.5 size-4 shrink-0 accent-accent-ink focus-visible:outline-none"
            />
            <span className="text-sm">
              <span className="block font-semibold">{method.label}</span>
              <span className="mt-0.5 block text-fg-muted tabular-nums">
                {feeLabel(method.value)}
              </span>
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p id="delivery-method-error" className="mt-1.5 text-sm font-medium text-sale-ink">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
