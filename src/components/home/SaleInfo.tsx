import { formatDateTime } from '@/lib/format'

type SaleInfoProps = {
  discounts: { id: number; name: string; endsAt?: string | null }[]
}

/** Хямдралын нэр, дуусах хугацаа (Хямдрал хэсгийн гарчгийн доор) */
export function SaleInfo({ discounts }: SaleInfoProps) {
  return (
    <ul className="mb-5 flex flex-wrap gap-2 sm:mb-6">
      {discounts.map((discount) => (
        <li
          key={discount.id}
          className="flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md bg-sale px-4 py-2.5 text-sm text-sale-fg"
        >
          <span className="font-bold">{discount.name}</span>
          {discount.endsAt ? (
            <span className="font-medium tabular-nums">
              {formatDateTime(discount.endsAt)} хүртэл
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
