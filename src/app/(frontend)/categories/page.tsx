import type { Metadata } from 'next'
import Link from 'next/link'

import { CategoryCard } from '@/components/shop/CategoryCard'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { getCatalog } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Ангилал',
  description: 'RC drift машинуудыг ангиллаар нь үзээрэй.',
  alternates: { canonical: '/categories' },
}

export default async function CategoriesPage() {
  const { categories, products } = await getCatalog()

  return (
    <Container className="py-8 lg:py-12">
      <h1 className="mb-6 font-display text-heading font-semibold sm:text-4xl lg:mb-10">Ангилал</h1>
      {categories.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-6">
          {categories.map((category, index) => (
            <li key={category.id} className="flex">
              <CategoryCard
                category={category}
                count={products.filter((p) => p.categoryId === category.id).length}
                eager={index < 3}
                className="w-full"
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Ангилал алга байна"
          action={
            <Link href="/cars" className={buttonClasses()}>
              Бүх машиныг үзэх
            </Link>
          }
        />
      )}
    </Container>
  )
}
