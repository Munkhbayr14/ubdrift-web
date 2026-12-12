import config from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Category, Media, Product } from '@/payload-types'

import type { CatalogItem } from './catalog-query'
import { getActiveDiscounts, resolveProductPrice, type PricingDiscount } from './pricing'

/*
 * Дэлгүүрийн хуудсуудын өгөгдөл (зөвхөн server). Нийтлэгдсэн машинуудыг л буцаана.
 * React cache: нэг хүсэлтэд (generateMetadata + page) нэг удаа уншина.
 * Одоохондоо хүсэлт бүрт (dynamic); data cache Фаз 3-т нэмэгдэнэ.
 */

/** Жагсаалт, картад хэрэгтэй машины мэдээлэл (үнэ lib/pricing.ts-ээр тооцогдсон) */
export type CatalogProduct = CatalogItem & {
  id: number
  slug: string
  isNew: boolean
  image: Media | null
  categoryId: number | null
  categoryName: string | null
  discountLabel: string | null
}

export function asMedia(value: number | Media | null | undefined): Media | null {
  return value && typeof value === 'object' && value.url ? value : null
}

export function asCategory(value: number | Category | null | undefined): Category | null {
  return value && typeof value === 'object' ? value : null
}

const getPayloadClient = cache(async () => {
  await connection()
  return getPayload({ config })
})

export const getCatalog = cache(async () => {
  const payload = await getPayloadClient()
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
        category: true,
        images: true,
        createdAt: true,
      },
    }),
    payload.find({ collection: 'categories', depth: 0, pagination: false, sort: 'order' }),
    getActiveDiscounts(payload),
  ])

  return {
    products: products.docs.map((product) => toCatalogProduct(product, discounts)),
    categories: categories.docs,
    discounts,
  }
})

function toCatalogProduct(
  product: Pick<
    Product,
    | 'id'
    | 'title'
    | 'slug'
    | 'sku'
    | 'scale'
    | 'price'
    | 'stock'
    | 'isNew'
    | 'category'
    | 'images'
    | 'createdAt'
  >,
  discounts: readonly PricingDiscount[],
): CatalogProduct {
  const category = asCategory(product.category)
  const pricing = resolveProductPrice(product, discounts)
  return {
    id: product.id,
    slug: product.slug ?? String(product.id),
    title: product.title,
    sku: product.sku,
    scale: product.scale,
    stock: product.stock,
    isNew: product.isNew ?? false,
    image: asMedia(product.images?.[0]),
    categoryId: category?.id ?? null,
    categorySlug: category?.slug ?? null,
    categoryName: category?.name ?? null,
    createdAt: product.createdAt,
    price: pricing.price,
    finalPrice: pricing.finalPrice,
    discountAmount: pricing.discountAmount,
    discountLabel: pricing.discountLabel,
  }
}

/** Нийтлэгдсэн машин slug-аар; олдохгүй бол null (хуудас 404 болно). */
export const getProductBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    where: { and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }] },
    depth: 1,
    limit: 1,
    pagination: false,
  })
  return docs[0] ?? null
})

/** Тухайн машинд холбогдсон сэтгэгдлүүд (admin-д бүртгэсэн бүгд, showOnHome-оос үл хамаарна) */
export async function getProductTestimonials(productId: number) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'testimonials',
    where: { product: { equals: productId } },
    depth: 1,
    limit: 12,
    sort: 'order',
  })
  return docs
}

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
