import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Advantages } from '@/components/home/Advantages'
import { CtaBand } from '@/components/home/CtaBand'
import { Hero } from '@/components/home/Hero'
import { HomeSection } from '@/components/home/HomeSection'
import { IntroHero } from '@/components/home/IntroHero'
import { SaleInfo } from '@/components/home/SaleInfo'
import { CategoryCard } from '@/components/shop/CategoryCard'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { TestimonialCard } from '@/components/shop/TestimonialCard'
import { getCatalog } from '@/lib/catalog'
import { getHomeContent } from '@/lib/home'
import type { HomeSectionType } from '@/lib/home-sections'
import { DEFAULT_SHOP_NAME } from '@/lib/shop-name'
import { getSiteSettings } from '@/lib/site-settings'

export const metadata: Metadata = { alternates: { canonical: '/' } }

/** Нэг хэсэгт харагдах машины дээд тоо; бусдыг "Бүгдийг үзэх"-ээр */
const PRODUCTS_PER_SECTION = 8
/** Том карт (2×2) + 4 жижиг = 2 бүтэн мөр */
const FEATURED_COUNT = 5

type SectionCopy = { title: string; subtitle?: string | null }

export default async function HomePage() {
  const [{ home, slides, testimonials }, catalog, settings] = await Promise.all([
    getHomeContent(),
    getCatalog(),
    getSiteSettings(),
  ])
  const { products, categories, discounts } = catalog

  // Худалдаж авах боломжтой машинууд түрүүнд
  const inStockFirst = [...products].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))
  const featured = inStockFirst.filter((p) => p.isFeatured).slice(0, FEATURED_COUNT)
  const newest = inStockFirst.filter((p) => p.isNew).slice(0, PRODUCTS_PER_SECTION)
  const onSale = inStockFirst
    .filter((p) => p.discountAmount > 0 && p.stock > 0)
    .slice(0, PRODUCTS_PER_SECTION)
  const saleDiscounts = discounts.filter((d) => onSale.some((p) => p.discountId === d.id))
  const categoryCounts = categories
    .map((category) => ({
      category,
      count: products.filter((p) => p.categoryId === category.id).length,
    }))
    .filter(({ count }) => count > 0)
  const advantages = home.advantages ?? []

  // Агуулгагүй хэсэг null буцаана: хоосон блок үлдэхгүй
  const renderSection: Record<HomeSectionType, (copy: SectionCopy) => ReactNode> = {
    featured: (copy) =>
      featured.length > 0 ? (
        <HomeSection id="featured" {...copy} action={{ label: 'Бүх машин', href: '/cars' }}>
          <ProductGrid products={featured} lead />
        </HomeSection>
      ) : null,
    new: (copy) =>
      newest.length > 0 ? (
        <HomeSection id="new" {...copy} action={{ label: 'Бүгдийг үзэх', href: '/cars' }}>
          <ProductGrid products={newest} />
        </HomeSection>
      ) : null,
    sale: (copy) =>
      onSale.length > 0 ? (
        <HomeSection id="sale" {...copy} action={{ label: 'Бүгдийг үзэх', href: '/cars?sale=1' }}>
          <SaleInfo discounts={saleDiscounts} />
          <ProductGrid products={onSale} />
        </HomeSection>
      ) : null,
    categories: (copy) =>
      categoryCounts.length > 0 ? (
        <HomeSection id="categories" {...copy}>
          <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] sm:gap-4">
            {categoryCounts.map(({ category, count }) => (
              <li key={category.id} className="flex">
                <CategoryCard category={category} count={count} className="w-full" />
              </li>
            ))}
          </ul>
        </HomeSection>
      ) : null,
    advantages: (copy) =>
      advantages.length > 0 ? (
        <HomeSection id="advantages" {...copy}>
          <Advantages items={advantages} />
        </HomeSection>
      ) : null,
    testimonials: (copy) =>
      testimonials.length > 0 ? (
        <HomeSection id="testimonials" {...copy}>
          {/* Гар утсанд хажуу тийш гүйлгэнэ, том дэлгэцэд grid */}
          <ul className="scrollbar-none -mx-gutter flex snap-x scroll-px-gutter gap-3 overflow-x-auto px-gutter sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {testimonials.map((testimonial) => (
              <li key={testimonial.id} className="flex w-[82%] shrink-0 snap-start sm:w-auto">
                <TestimonialCard testimonial={testimonial} showProduct />
              </li>
            ))}
          </ul>
        </HomeSection>
      ) : null,
    cta: (copy) =>
      home.cta?.label && home.cta.link ? (
        <CtaBand {...copy} label={home.cta.label} href={home.cta.link} />
      ) : null,
  }

  return (
    <>
      <h1 className="sr-only">
        {settings.shopName || DEFAULT_SHOP_NAME} — RC drift машины онлайн дэлгүүр
      </h1>
      {slides.length > 0 ? <Hero slides={slides} /> : <IntroHero />}
      <div className="flex flex-col gap-section pt-8 sm:pt-12">
        {(home.sections ?? [])
          .filter((section) => section.isActive)
          .map(({ type, title, subtitle }) => {
            const content = renderSection[type]({ title, subtitle })
            return content ? <div key={type}>{content}</div> : null
          })}
      </div>
    </>
  )
}
