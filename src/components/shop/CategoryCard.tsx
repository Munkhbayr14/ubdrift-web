import Image from 'next/image'
import Link from 'next/link'

import { ArrowRightIcon } from '@/components/ui/icons'
import type { CatalogCategory } from '@/lib/catalog'
import { cn } from '@/lib/cn'

type CategoryCardProps = {
  category: CatalogCategory
  /** Энэ ангилалд байгаа нийтлэгдсэн машины тоо */
  count: number
  /** Дэлгэц дээр шууд харагдах эхний картуудад (LCP) */
  eager?: boolean
  className?: string
}

export function CategoryCard({ category, count, eager = false, className }: CategoryCardProps) {
  return (
    <Link
      href={`/cars?category=${category.slug}`}
      // Зураг дээрх текст аль ч горимд цайвар байна
      data-theme="dark"
      className={cn(
        'group relative flex min-h-44 flex-col justify-end overflow-hidden rounded-lg bg-surface p-5 text-fg sm:min-h-56',
        className,
      )}
    >
      {category.image ? (
        <Image
          src={category.image.url}
          alt=""
          width={category.image.width}
          height={category.image.height}
          sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw"
          loading={eager ? 'eager' : 'lazy'}
          className="absolute inset-0 size-full object-cover transition-transform duration-[var(--duration-slow)] group-hover:scale-[1.03]"
        />
      ) : null}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-black/5"
      />
      <span className="relative flex items-end justify-between gap-4">
        <span>
          <span className="block font-display text-lg leading-snug font-semibold text-balance">
            {category.name}
          </span>
          <span className="mt-1 block text-sm text-fg/80 tabular-nums">{count} машин</span>
        </span>
        <ArrowRightIcon className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  )
}
