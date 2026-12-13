import type { CatalogProduct } from '@/lib/catalog'
import { cn } from '@/lib/cn'

import { ProductCard } from './ProductCard'

type ProductGridProps = {
  products: CatalogProduct[]
  /** Эхний машиныг том картаар (5-аас олон машинтай үед л, lg-ээс дээш) */
  lead?: boolean
  className?: string
}

/** 4 баганат машины жагсаалт (гар утсанд 2). */
export function ProductGrid({ products, lead = false, className }: ProductGridProps) {
  const hasLead = lead && products.length >= 5

  return (
    <ul className={cn('grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4', className)}>
      {products.map((product, index) => {
        const isLead = hasLead && index === 0
        return (
          <li key={product.id} className={cn('flex', isLead && 'col-span-2 lg:row-span-2')}>
            <ProductCard product={product} lead={isLead} className="w-full" />
          </li>
        )
      })}
    </ul>
  )
}
