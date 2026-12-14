/*
 * /cars хуудасны шүүлтүүр, эрэмбэ, хуудаслалт. Цэвэр функцууд: server (шүүх) болон
 * client (URL үүсгэх) хоёуланд ашиглагдана, тиймээс payload/DB import хийхгүй.
 * Үнэ ба хямдрал lib/pricing.ts-ээр урьдчилан тооцогдсон байна (finalPrice-аар шүүнэ).
 */

export const CATALOG_PAGE_SIZE = 12

export const CATALOG_SORTS = [
  { value: 'new', label: 'Шинэ нь эхэнд' },
  { value: 'price-asc', label: 'Хямд нь эхэнд' },
  { value: 'price-desc', label: 'Үнэтэй нь эхэнд' },
  { value: 'discount', label: 'Хямдралаар' },
] as const

export type CatalogSort = (typeof CATALOG_SORTS)[number]['value']

const DEFAULT_SORT: CatalogSort = 'new'
const MAX_QUERY_LENGTH = 100

export type CatalogQuery = {
  /** Ангиллын slug */
  category: string | null
  scale: string | null
  /** Эцсийн (хямдралын дараах) үнийн доод/дээд хязгаар, ₮ */
  minPrice: number | null
  maxPrice: number | null
  inStock: boolean
  onSale: boolean
  sort: CatalogSort
  /** Нэр эсвэл SKU-гаар хайх текст */
  q: string
  /** "Цааш үзэх"-ээр нэмэгдэнэ: эхний page × PAGE_SIZE машин харагдана */
  page: number
}

export type RawSearchParams = Record<string, string | string[] | undefined>

/** Шүүх, эрэмбэлэхэд хэрэгтэй хамгийн бага мэдээлэл */
export type CatalogItem = {
  title: string
  sku: string
  categorySlug: string | null
  /** null: сэлбэг, дагалдах хэрэгсэл */
  scale: string | null
  stock: number
  price: number
  finalPrice: number
  discountAmount: number
  /** ISO огноо, "шинэ" эрэмбэд */
  createdAt: string
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function parseMoney(value: string | undefined): number | null {
  if (!value || !/^\d{1,12}$/.test(value.trim())) return null
  return Number(value.trim())
}

function parsePage(value: string | undefined): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 && page <= 100 ? page : 1
}

function isSort(value: string | undefined): value is CatalogSort {
  return CATALOG_SORTS.some((sort) => sort.value === value)
}

/** URL query → CatalogQuery. Буруу утгыг үл тоомсорлоно (алдаа шидэхгүй). */
export function parseCatalogQuery(params: RawSearchParams): CatalogQuery {
  const sort = first(params.sort)
  return {
    category: first(params.category)?.trim() || null,
    scale: first(params.scale)?.trim() || null,
    minPrice: parseMoney(first(params.min)),
    maxPrice: parseMoney(first(params.max)),
    inStock: first(params.stock) === '1',
    onSale: first(params.sale) === '1',
    sort: isSort(sort) ? sort : DEFAULT_SORT,
    q: (first(params.q) ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_QUERY_LENGTH),
    page: parsePage(first(params.page)),
  }
}

/** Хуудас, эрэмбэ, хайлтаас бусад шүүлтүүрийн тоо (гар утасны "Шүүлтүүр (2)" товчинд) */
export function countActiveFilters(query: CatalogQuery): number {
  return [
    query.category,
    query.scale,
    query.minPrice !== null || query.maxPrice !== null,
    query.inStock,
    query.onSale,
  ].filter(Boolean).length
}

/** CatalogQuery → "/cars?…". Анхдагч утгуудыг URL-д бичихгүй. */
export function catalogHref(query: CatalogQuery, overrides: Partial<CatalogQuery> = {}): string {
  const next = { ...query, ...overrides }
  const params = new URLSearchParams()
  if (next.q) params.set('q', next.q)
  if (next.category) params.set('category', next.category)
  if (next.scale) params.set('scale', next.scale)
  if (next.minPrice !== null) params.set('min', String(next.minPrice))
  if (next.maxPrice !== null) params.set('max', String(next.maxPrice))
  if (next.inStock) params.set('stock', '1')
  if (next.onSale) params.set('sale', '1')
  if (next.sort !== DEFAULT_SORT) params.set('sort', next.sort)
  if (next.page > 1) params.set('page', String(next.page))
  const search = params.toString()
  return search ? `/cars?${search}` : '/cars'
}

function matchesQuery(item: CatalogItem, q: string): boolean {
  if (!q) return true
  const needle = q.toLowerCase()
  return item.title.toLowerCase().includes(needle) || item.sku.toLowerCase().includes(needle)
}

function discountRatio(item: CatalogItem): number {
  return item.price > 0 ? item.discountAmount / item.price : 0
}

function compareNewest(a: CatalogItem, b: CatalogItem): number {
  return b.createdAt.localeCompare(a.createdAt)
}

const comparators: Record<CatalogSort, (a: CatalogItem, b: CatalogItem) => number> = {
  new: compareNewest,
  'price-asc': (a, b) => a.finalPrice - b.finalPrice || compareNewest(a, b),
  'price-desc': (a, b) => b.finalPrice - a.finalPrice || compareNewest(a, b),
  discount: (a, b) =>
    discountRatio(b) - discountRatio(a) ||
    b.discountAmount - a.discountAmount ||
    compareNewest(a, b),
}

/** Шүүж, эрэмбэлсэн бүх үр дүн (хуудаслахаас өмнө). Эх массивыг өөрчлөхгүй. */
export function filterAndSortCatalog<T extends CatalogItem>(
  items: readonly T[],
  query: CatalogQuery,
): T[] {
  return items
    .filter(
      (item) =>
        (!query.category || item.categorySlug === query.category) &&
        (!query.scale || item.scale === query.scale) &&
        (query.minPrice === null || item.finalPrice >= query.minPrice) &&
        (query.maxPrice === null || item.finalPrice <= query.maxPrice) &&
        (!query.inStock || item.stock > 0) &&
        (!query.onSale || item.discountAmount > 0) &&
        matchesQuery(item, query.q),
    )
    .sort(comparators[query.sort])
}

/** "Цааш үзэх": эхний page × PAGE_SIZE машин */
export function paginateCatalog<T>(items: readonly T[], page: number) {
  const visible = items.slice(0, page * CATALOG_PAGE_SIZE)
  return { visible, hasMore: items.length > visible.length }
}
