import { describe, expect, it } from 'vitest'

import {
  CATALOG_PAGE_SIZE,
  catalogHref,
  countActiveFilters,
  filterAndSortCatalog,
  paginateCatalog,
  parseCatalogQuery,
  type CatalogItem,
} from './catalog-query'

function item(overrides: Partial<CatalogItem> & Pick<CatalogItem, 'title'>): CatalogItem {
  return {
    sku: overrides.title.toUpperCase(),
    categorySlug: 'rwd',
    scale: '1:10',
    stock: 5,
    price: 100_000,
    finalPrice: 100_000,
    discountAmount: 0,
    createdAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

const ITEMS: CatalogItem[] = [
  item({ title: 'Alpha', price: 500_000, finalPrice: 500_000, createdAt: '2026-12-03T00:00:00Z' }),
  item({
    title: 'Bravo',
    price: 400_000,
    finalPrice: 340_000,
    discountAmount: 60_000,
    createdAt: '2026-12-02T00:00:00Z',
  }),
  item({
    title: 'Charlie',
    categorySlug: 'mini',
    scale: '1:24',
    price: 100_000,
    finalPrice: 50_000,
    discountAmount: 50_000,
    createdAt: '2026-12-01T00:00:00Z',
  }),
  item({ title: 'Дрифт Delta', sku: 'SEED-RWD-009', stock: 0, createdAt: '2026-12-04T00:00:00Z' }),
]

const titles = (items: CatalogItem[]) => items.map((i) => i.title)

describe('parseCatalogQuery', () => {
  it('хоосон query → анхдагч утгууд', () => {
    expect(parseCatalogQuery({})).toEqual({
      category: null,
      scale: null,
      minPrice: null,
      maxPrice: null,
      inStock: false,
      onSale: false,
      sort: 'new',
      q: '',
      page: 1,
    })
  })

  it('бүх утгыг уншина', () => {
    const query = parseCatalogQuery({
      category: 'rwd',
      scale: '1:10',
      min: '100000',
      max: '900000',
      stock: '1',
      sale: '1',
      sort: 'price-asc',
      q: '  drift   pro ',
      page: '3',
    })
    expect(query).toMatchObject({
      category: 'rwd',
      scale: '1:10',
      minPrice: 100_000,
      maxPrice: 900_000,
      inStock: true,
      onSale: true,
      sort: 'price-asc',
      q: 'drift pro',
      page: 3,
    })
  })

  it('буруу утгыг үл тоомсорлоно', () => {
    const query = parseCatalogQuery({
      min: '-5',
      max: '12.5',
      sort: 'cheapest',
      page: '0',
      stock: 'true',
    })
    expect(query).toMatchObject({
      minPrice: null,
      maxPrice: null,
      sort: 'new',
      page: 1,
      inStock: false,
    })
    expect(parseCatalogQuery({ page: 'abc' }).page).toBe(1)
  })

  it('давхар параметрийн эхнийхийг авна', () => {
    expect(parseCatalogQuery({ category: ['rwd', 'mini'] }).category).toBe('rwd')
  })
})

describe('catalogHref', () => {
  it('анхдагч утгуудыг бичихгүй', () => {
    expect(catalogHref(parseCatalogQuery({}))).toBe('/cars')
  })

  it('query-г буцааж уншихад ижил гарна', () => {
    const raw = { q: 'ae86', category: 'rwd', min: '1000', stock: '1', sort: 'discount', page: '2' }
    const href = catalogHref(parseCatalogQuery(raw))
    const params = Object.fromEntries(new URL(href, 'http://x').searchParams)
    expect(params).toEqual(raw)
  })

  it('override-оор хуудсыг дахин 1 болгоно', () => {
    const query = parseCatalogQuery({ sale: '1', page: '4' })
    expect(catalogHref(query, { page: 1, sort: 'price-desc' })).toBe('/cars?sale=1&sort=price-desc')
  })
})

describe('countActiveFilters', () => {
  it('үнийн хүрээг нэг шүүлтүүр гэж тоолно, эрэмбэ/хайлтыг тоолохгүй', () => {
    const query = parseCatalogQuery({ min: '1', max: '2', sale: '1', sort: 'discount', q: 'x' })
    expect(countActiveFilters(query)).toBe(2)
  })
})

describe('filterAndSortCatalog', () => {
  const run = (raw: Record<string, string>) =>
    titles(filterAndSortCatalog(ITEMS, parseCatalogQuery(raw)))

  it('анхдагч: шинэ нь эхэндээ', () => {
    expect(run({})).toEqual(['Дрифт Delta', 'Alpha', 'Bravo', 'Charlie'])
  })

  it('ангилал, масштабаар шүүнэ', () => {
    expect(run({ category: 'mini' })).toEqual(['Charlie'])
    expect(run({ scale: '1:10' })).toEqual(['Дрифт Delta', 'Alpha', 'Bravo'])
  })

  it('үнийн хүрээ хямдралын дараах үнээр, хязгаарыг оролцуулна', () => {
    // Bravo-гийн үндсэн үнэ 400,000 боловч эцсийн үнэ 340,000
    expect(run({ min: '50000', max: '340000' })).toEqual(['Дрифт Delta', 'Bravo', 'Charlie'])
    expect(run({ min: '50001', max: '339999' })).toEqual(['Дрифт Delta'])
  })

  it('зөвхөн бэлэн, зөвхөн хямдралтай', () => {
    expect(run({ stock: '1' })).not.toContain('Дрифт Delta')
    expect(run({ sale: '1' })).toEqual(['Bravo', 'Charlie'])
  })

  it('нэр, SKU-гаар том/жижиг үсэг ялгахгүй хайна (кирилл орно)', () => {
    expect(run({ q: 'дрифт' })).toEqual(['Дрифт Delta'])
    expect(run({ q: 'seed-rwd' })).toEqual(['Дрифт Delta'])
    expect(run({ q: 'ALPHA' })).toEqual(['Alpha'])
  })

  it('үнээр эрэмбэлэхэд эцсийн үнийг ашиглана, тэнцвэл шинэ нь эхэнд', () => {
    expect(run({ sort: 'price-asc' })).toEqual(['Charlie', 'Дрифт Delta', 'Bravo', 'Alpha'])
    expect(run({ sort: 'price-desc' })).toEqual(['Alpha', 'Bravo', 'Дрифт Delta', 'Charlie'])
  })

  it('хямдралын эрэмбэ хувиар (Charlie 50% > Bravo 15%)', () => {
    expect(run({ sort: 'discount' }).slice(0, 2)).toEqual(['Charlie', 'Bravo'])
  })

  it('эх массивыг өөрчлөхгүй', () => {
    const before = titles(ITEMS)
    run({ sort: 'price-asc' })
    expect(titles(ITEMS)).toEqual(before)
  })
})

describe('paginateCatalog', () => {
  const many = Array.from({ length: CATALOG_PAGE_SIZE * 2 + 1 }, (_, i) => i)

  it('page × PAGE_SIZE хүртэл харуулна', () => {
    expect(paginateCatalog(many, 1)).toEqual({
      visible: many.slice(0, CATALOG_PAGE_SIZE),
      hasMore: true,
    })
    expect(paginateCatalog(many, 3)).toEqual({ visible: many, hasMore: false })
  })
})
