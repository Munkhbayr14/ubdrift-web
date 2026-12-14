import Image from 'next/image'
import Link from 'next/link'

import { ArrowRightIcon } from '@/components/ui/icons'
import type { CatalogCategory } from '@/lib/catalog'
import { cn } from '@/lib/cn'

type CategoryCardProps = {
  category: CatalogCategory
  /** Энэ ангилалд байгаа нийтлэгдсэн барааны тоо */
  count: number
  /** Дэлгэц дээр шууд харагдах эхний картуудад (LCP) */
  eager?: boolean
  className?: string
}

/** Ангиллын карт: том дөрвөлжин зураг, доор нь нэр, сум. */
export function CategoryCard({ category, count, eager = false, className }: CategoryCardProps) {
  return (
    <Link
      href={`/cars?category=${category.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-strong',
        className,
      )}
    >
      <span className="block aspect-square overflow-hidden bg-surface-2">
        {category.image ? (
          <Image
            src={category.image.url}
            alt=""
            width={category.image.width}
            height={category.image.height}
            sizes="(min-width: 80rem) 25rem, (min-width: 64rem) 33vw, 50vw"
            loading={eager ? 'eager' : 'lazy'}
            className="size-full object-cover transition-transform duration-[var(--duration-slow)] group-hover:scale-[1.03]"
          />
        ) : null}
      </span>
      <span className="flex flex-1 flex-col items-center justify-center gap-1 p-3 text-center sm:p-5">
        <span className="flex items-center gap-2 font-display text-sm leading-snug font-semibold sm:gap-3 sm:text-lg">
          <span className="text-balance">{category.name}</span>
          <ArrowRightIcon className="size-4 shrink-0 transition-transform group-hover:translate-x-1 sm:size-5" />
        </span>
        <span className="text-xs text-fg-muted tabular-nums sm:text-sm">{count} бараа</span>
      </span>
    </Link>
  )
}
