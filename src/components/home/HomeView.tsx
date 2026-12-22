import { CategoryCard } from '@/components/shop/CategoryCard'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { TestimonialCard } from '@/components/shop/TestimonialCard'
import { getCatalog } from '@/lib/catalog'
import { getHomeContent } from '@/lib/home'
import { DEFAULT_SHOP_NAME, DEFAULT_TAGLINE } from '@/lib/shop-name'
import { getSiteSettings } from '@/lib/site-settings'

import { Hero } from './Hero'
import { HomePreview } from './HomePreview'
import { HomeSections, type HomeSectionContent } from './HomeSections'
import { IntroHero } from './IntroHero'
import { SaleInfo } from './SaleInfo'

/** Нэг хэсэгт харагдах машины дээд тоо; бусдыг "Бүгдийг үзэх"-ээр */
const PRODUCTS_PER_SECTION = 8
/** Том карт (2×2) + 4 жижиг = 2 бүтэн мөр */
const FEATURED_COUNT = 5

/** Нүүр хуудас. `preview`: admin-ы "Нүүр хуудас угсрах" дэлгэцийн баруун талд харагдах хувилбар. */
export async function HomeView({ preview = false }: { preview?: boolean }) {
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

  const content: HomeSectionContent = {
    featured:
      featured.length > 0
        ? {
            action: { label: 'Бүх машин', href: '/cars' },
            body: <ProductGrid products={featured} lead />,
          }
        : undefined,
    new:
      newest.length > 0
        ? {
            action: { label: 'Бүгдийг үзэх', href: '/cars' },
            body: <ProductGrid products={newest} />,
          }
        : undefined,
    sale:
      onSale.length > 0
        ? {
            action: { label: 'Бүгдийг үзэх', href: '/cars?sale=1' },
            body: (
              <>
                <SaleInfo discounts={saleDiscounts} />
                <ProductGrid products={onSale} />
              </>
            ),
          }
        : undefined,
    categories:
      categoryCounts.length > 0
        ? {
            body: (
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-6">
                {categoryCounts.map(({ category, count }) => (
                  <li key={category.id} className="flex">
                    <CategoryCard category={category} count={count} className="w-full" />
                  </li>
                ))}
              </ul>
            ),
          }
        : undefined,
    testimonials:
      testimonials.length > 0
        ? {
            // Гар утсанд хажуу тийш гүйлгэнэ, том дэлгэцэд grid
            body: (
              <ul className="scrollbar-none -mx-gutter flex snap-x scroll-px-gutter gap-3 overflow-x-auto px-gutter sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
                {testimonials.map((testimonial) => (
                  <li key={testimonial.id} className="flex w-[82%] shrink-0 snap-start sm:w-auto">
                    <TestimonialCard testimonial={testimonial} showProduct />
                  </li>
                ))}
              </ul>
            ),
          }
        : undefined,
  }

  return (
    <>
      <h1 className="sr-only">
        {settings.shopName || DEFAULT_SHOP_NAME} — {settings.tagline || DEFAULT_TAGLINE}
      </h1>
      {slides.length > 0 ? <Hero slides={slides} /> : <IntroHero />}
      {preview ? (
        <HomePreview saved={home} content={content} />
      ) : (
        <HomeSections home={home} content={content} />
      )}
    </>
  )
}
