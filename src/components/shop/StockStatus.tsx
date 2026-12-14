import { cn } from '@/lib/cn'

/** Энэ тоо ба түүнээс доош үед "2 ширхэг үлдсэн" гэж анхааруулна */
export const LOW_STOCK_THRESHOLD = 3

type StockStatusProps = {
  stock: number
  className?: string
}

export function StockStatus({ stock, className }: StockStatusProps) {
  const tone =
    stock <= 0
      ? { dot: 'bg-fg-muted', text: 'text-fg-muted', label: 'Дууссан' }
      : stock <= LOW_STOCK_THRESHOLD
        ? { dot: 'bg-sale', text: 'text-sale-ink', label: `${stock} ширхэг үлдсэн` }
        : { dot: 'bg-accent-ink', text: 'text-fg-muted', label: 'Бэлэн байгаа' }

  return (
    <p className={cn('flex items-center gap-2 text-sm font-medium', tone.text, className)}>
      <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', tone.dot)} />
      {tone.label}
    </p>
  )
}
