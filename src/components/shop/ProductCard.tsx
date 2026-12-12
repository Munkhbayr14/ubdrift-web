import Image from 'next/image'
import Link from 'next/link'

import { AddToCartButton } from '@/components/cart/AddToCartButton'
import { Badge } from '@/components/ui/Badge'
import { Price } from '@/components/ui/Price'
import type { CatalogProduct } from '@/lib/catalog'
import { cn } from '@/lib/cn'

import { StockStatus } from './StockStatus'

type ProductCardProps = {
  product: CatalogProduct
  /** Эхний мөрийн (LCP) зургийг шууд ачаална */
  priority?: boolean
  className?: string
}

export function ProductCard({ product, priority = false, className }: ProductCardProps) {
  const soldOut = product.stock <= 0
  const href = `/cars/${product.slug}`

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-colors hover:border-line-strong',
        // Холбоос focus авахад бүх карт тодорно
        'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        {product.image ? (
          <Image
            src={product.image.url!}
            alt={product.image.alt}
            width={product.image.width ?? 1200}
            height={product.image.height ?? 900}
            unoptimized
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            className={cn(
              'size-full object-cover transition-transform duration-[var(--duration-slow)] group-hover:scale-[1.03]',
              soldOut && 'opacity-60',
            )}
          />
        ) : null}
        <div className="absolute top-2 left-2 flex sm:top-3 sm:left-3 flex-wrap gap-1.5">
          {soldOut ? (
            <Badge variant="soldout" />
          ) : (
            <>
              {product.discountLabel ? <Badge variant="sale">{product.discountLabel}</Badge> : null}
              {product.isNew ? <Badge variant="new" /> : null}
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div>
          <p className="text-xs font-semibold text-fg-muted">
            {[product.categoryName, product.scale].filter(Boolean).join(' · ')}
          </p>
          <h3 className="mt-1 font-display text-base leading-snug font-semibold text-balance">
            {/* Картын бүх талбай дарагдана (::after), товч дээгүүр нь гарна */}
            <Link
              href={href}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {product.title}
            </Link>
          </h3>
        </div>
        <div className="mt-auto flex flex-col gap-1">
          <Price price={product.price} finalPrice={product.finalPrice} />
          <StockStatus stock={product.stock} />
        </div>
        <AddToCartButton
          productId={product.id}
          stock={product.stock}
          className="relative z-10 w-full"
        />
      </div>
    </article>
  )
}
