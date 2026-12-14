import type { Metadata } from 'next'
import Link from 'next/link'

import { CatalogFilters, CatalogSortSelect } from '@/components/shop/CatalogFilters'
import { CatalogNavigationProvider, CatalogResults } from '@/components/shop/CatalogNavigation'
import { MobileFilters } from '@/components/shop/MobileFilters'
import { ProductCard } from '@/components/shop/ProductCard'
import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { CloseIcon } from '@/components/ui/icons'
import { getCatalog } from '@/lib/catalog'
import {
  catalogHref,
  filterAndSortCatalog,
  paginateCatalog,
  parseCatalogQuery,
  type RawSearchParams,
} from '@/lib/catalog-query'

type CarsPageProps = { searchParams: Promise<RawSearchParams> }

/** Гар утсанд ачаалмагц харагдах 2×2 карт: зургийг нь lazy хийвэл LCP удааширна */
const PRIORITY_IMAGES = 4

const DEFAULT_DESCRIPTION =
  'RC drift машинууд: RWD дрифт, 4WD, мини машинууд. Ангилал, масштаб, үнээр шүүж сонгоно уу.'

/** Ангиллын slug буруу бол шүүлтүүргүй гэж үзнэ */
async function resolveQuery(searchParams: CarsPageProps['searchParams']) {
  const query = parseCatalogQuery(await searchParams)
  const catalog = await getCatalog()
  const category = catalog.categories.find((c) => c.slug === query.category) ?? null
  return { query: category ? query : { ...query, category: null }, category, catalog }
}

export async function generateMetadata({ searchParams }: CarsPageProps): Promise<Metadata> {
  const { query, category } = await resolveQuery(searchParams)
  const title = query.q ? `“${query.q}” хайлтын үр дүн` : (category?.name ?? 'Машинууд')
  return {
    title,
    description: category?.description || DEFAULT_DESCRIPTION,
    alternates: { canonical: category ? `/cars?category=${category.slug}` : '/cars' },
  }
}

function scaleDenominator(scale: string): number {
  return Number(scale.split(':')[1]) || 0
}

export default async function CarsPage({ searchParams }: CarsPageProps) {
  const { query, category, catalog } = await resolveQuery(searchParams)
  const results = filterAndSortCatalog(catalog.products, query)
  const { visible, hasMore } = paginateCatalog(results, query.page)

  const categoryOptions = catalog.categories
    .filter((c) => c.slug)
    .map((c) => ({ label: c.name, value: c.slug! }))
  const scaleOptions = [...new Set(catalog.products.map((p) => p.scale))]
    .sort((a, b) => scaleDenominator(a) - scaleDenominator(b))
    .map((scale) => ({ label: scale, value: scale }))
  const filterProps = { query, categoryOptions, scaleOptions }

  return (
    <CatalogNavigationProvider>
      <Container className="py-8 lg:py-12">
        <header className="mb-6 max-w-2xl lg:mb-10">
          <p className="mb-2 text-xs font-bold tracking-[0.2em] text-accent-ink uppercase">
            Каталог
          </p>
          <h1 className="font-display text-heading font-semibold text-balance sm:text-4xl">
            {category?.name ?? 'Машинууд'}
          </h1>
          {category?.description ? (
            <p className="mt-3 text-fg-muted text-pretty">{category.description}</p>
          ) : null}
          {query.q ? (
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-fg-muted">Хайлт:</span>
              <Link
                href={catalogHref(query, { q: '', page: 1 })}
                scroll={false}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 font-semibold transition-colors hover:border-fg-muted"
              >
                {query.q}
                <CloseIcon className="size-4" />
                <span className="sr-only">хайлтыг арилгах</span>
              </Link>
            </p>
          ) : null}
        </header>

        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[16rem_minmax(0,1fr)]">
          <aside aria-labelledby="filters-heading" className="hidden lg:block">
            <div className="sticky top-24">
              <h2 id="filters-heading" className="mb-5 font-display text-base font-semibold">
                Шүүлтүүр
              </h2>
              <CatalogFilters {...filterProps} />
            </div>
          </aside>

          <section aria-labelledby="results-heading">
            <h2 id="results-heading" className="sr-only">
              Машинуудын жагсаалт
            </h2>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <MobileFilters {...filterProps} total={results.length} />
              <p
                role="status"
                className="order-last w-full text-sm text-fg-muted lg:order-none lg:w-auto"
              >
                <span className="font-semibold text-fg tabular-nums">{results.length}</span> машин
              </p>
              <CatalogSortSelect
                query={query}
                className="min-w-0 flex-1 sm:ml-auto sm:max-w-60 lg:w-60 lg:flex-none"
              />
            </div>

            <CatalogResults>
              {visible.length > 0 ? (
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                  {visible.map((product, index) => (
                    <li key={product.id} className="flex">
                      <ProductCard
                        product={product}
                        priority={index < PRIORITY_IMAGES}
                        className="w-full"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="Тохирох машин олдсонгүй"
                  description="Шүүлтүүр эсвэл хайлтаа өөрчлөөд дахин оролдоно уу."
                  action={
                    <Link href="/cars" className={buttonClasses({ variant: 'secondary' })}>
                      Бүх машиныг үзэх
                    </Link>
                  }
                />
              )}

              {hasMore ? (
                <div className="mt-10 flex flex-col items-center gap-3">
                  <p className="text-sm text-fg-muted tabular-nums">
                    {results.length}-аас {visible.length} машин харагдаж байна
                  </p>
                  <Link
                    href={catalogHref(query, { page: query.page + 1 })}
                    scroll={false}
                    className={buttonClasses({ variant: 'secondary', size: 'lg' })}
                  >
                    Цааш үзэх
                  </Link>
                </div>
              ) : null}
            </CatalogResults>
          </section>
        </div>
      </Container>
    </CatalogNavigationProvider>
  )
}
