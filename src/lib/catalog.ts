import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { cache } from 'react'

import { isActiveNow } from '@/fields/activeWindow'
import type { Category, Product } from '@/payload-types'

import type { CatalogItem } from './catalog-query'
import { toStoreImage, type StoreImage } from './media'
import { resolveProductPrice, type PricingDiscount } from './pricing'
import { STOREFRONT_REVALIDATE_SECONDS, STOREFRONT_TAG } from './revalidate'
import { visibleScale } from './scale'
import { toStoreTestimonial } from './testimonials'

/*
 * Дэлгүүрийн хуудсуудын өгөгдөл (зөвхөн server). Нийтлэгдсэн машинуудыг л буцаана.
 *  - unstable_cache: DB-ийн уншилтыг хүсэлт хооронд хадгална. Admin-д хадгалахад
 *    hooks/revalidateStorefront.ts бүгдийг шинэчилнэ. Кэшэд ХУГАЦААнаас хамаарах юм хийхгүй:
 *    хямдрал идэвхтэй эсэх, эцсийн үнийг хүсэлт бүрт тооцно.
 *  - React cache: нэг хүсэлтэд (generateMetadata + page) нэг удаа тооцно.
 * Сагс, checkout энэ кэшийг ашиглахгүй, DB-ээс шууд уншина (lib/cart/load-quote.ts).
 */

const cacheOptions = { tags: [STOREFRONT_TAG], revalidate: STOREFRONT_REVALIDATE_SECONDS }

/** Жагсаалт, картад хэрэгтэй машины мэдээлэл (үнэ lib/pricing.ts-ээр тооцогдсон) */
export type CatalogProduct = CatalogItem & {
  id: number
  slug: string
  isNew: boolean
  isFeatured: boolean
  updatedAt: string
  image: StoreImage | null
  categoryId: number | null
  categoryName: string | null
  discountLabel: string | null
  discountId: number | null
}

export function asCategory(value: number | Category | null | undefined): Category | null {
  return value && typeof value === 'object' ? value : null
}

const loadCatalog = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [products, categories, discounts] = await Promise.all([
      payload.find({
        collection: 'products',
        where: { status: { equals: 'published' } },
        depth: 1,
        pagination: false,
        select: {
          title: true,
          slug: true,
          sku: true,
          scale: true,
          price: true,
          stock: true,
          isNew: true,
          isFeatured: true,
          category: true,
          images: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      payload.find({ collection: 'categories', depth: 1, pagination: false, sort: 'order' }),
      payload.find({
        collection: 'discounts',
        where: { isActive: { equals: true } },
        sort: 'id',
        depth: 0,
        pagination: false,
      }),
    ])

    return {
      products: products.docs.map((product) => {
        const category = asCategory(product.category)
        return {
          id: product.id,
          slug: product.slug ?? String(product.id),
          title: product.title,
          sku: product.sku,
          scale: visibleScale(product.scale),
          price: product.price,
          stock: product.stock,
          isNew: product.isNew ?? false,
          isFeatured: product.isFeatured ?? false,
          image: toStoreImage(product.images?.[0]),
          categoryId: category?.id ?? null,
          categorySlug: category?.slug ?? null,
          categoryName: category?.name ?? null,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        }
      }),
      categories: categories.docs.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description ?? null,
        image: toStoreImage(category.image),
      })),
      discounts: discounts.docs,
    }
  },
  ['catalog'],
  cacheOptions,
)

export type CatalogCategory = Awaited<ReturnType<typeof loadCatalog>>['categories'][number]

export const getCatalog = cache(async () => {
  await connection()
  const { products, categories, discounts } = await loadCatalog()
  const now = new Date()
  const active = discounts.filter((discount) => isActiveNow(discount, now))
  return {
    products: products.map((product) => withPrice(product, active)),
    categories,
    discounts: active,
  }
})

type CachedProduct = Awaited<ReturnType<typeof loadCatalog>>['products'][number]

function withPrice(product: CachedProduct, discounts: readonly PricingDiscount[]): CatalogProduct {
  return {
    ...product,
    ...resolveProductPrice(
      { id: product.id, price: product.price, category: product.categoryId },
      discounts,
    ),
  }
}

const loadProduct = unstable_cache(
  async (id: number): Promise<Product | null> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'products',
      where: { and: [{ id: { equals: id } }, { status: { equals: 'published' } }] },
      depth: 1,
      limit: 1,
      pagination: false,
    })
    return docs[0] ?? null
  },
  ['product'],
  cacheOptions,
)

/**
 * Нийтлэгдсэн машин slug-аар; олдохгүй бол null (хуудас 404 болно).
 * Эхлээд каталогоос хайна: байхгүй slug бүрт DB асууж, кэшийн бичлэг үүсгэхгүй.
 */
export const getProductBySlug = cache(async (slug: string) => {
  const { products } = await getCatalog()
  const match = products.find((product) => product.slug === slug)
  return match ? loadProduct(match.id) : null
})

/** Тухайн барааны сэтгэгдлүүд (admin-ий сайтад гаргасан бүгд, showOnHome-оос үл хамаарна) */
export const getProductTestimonials = unstable_cache(
  async (productId: number) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'testimonials',
      where: { product: { equals: productId }, status: { equals: 'published' } },
      depth: 1,
      limit: 50,
      sort: ['order', '-createdAt'],
    })
    return docs.map(toStoreTestimonial)
  },
  ['product-testimonials'],
  cacheOptions,
)

/** Төстэй машинууд: admin-ий сонгосон "холбоотой" машинууд, дутвал ижил ангиллынх. */
export function pickRelatedProducts(
  products: readonly CatalogProduct[],
  current: { id: number; categoryId: number | null; relatedIds: number[] },
  limit = 4,
): CatalogProduct[] {
  const others = products.filter((p) => p.id !== current.id)
  const chosen = current.relatedIds
    .map((id) => others.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p))
  const sameCategory = others.filter(
    (p) =>
      current.categoryId !== null && p.categoryId === current.categoryId && !chosen.includes(p),
  )
  return [...chosen, ...sameCategory].slice(0, limit)
}
