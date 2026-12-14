import type { MetadataRoute } from 'next'

import { getCatalog } from '@/lib/catalog'
import { getSiteOrigin } from '@/lib/site-url'

/** Нийтлэгдсэн машин, ангилал бүр. Admin-д өөрчлөхөд каталогийн кэштэй хамт шинэчлэгдэнэ. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [origin, { products, categories }] = await Promise.all([getSiteOrigin(), getCatalog()])

  return [
    { url: `${origin}/` },
    { url: `${origin}/cars` },
    { url: `${origin}/categories` },
    { url: `${origin}/contact` },
    ...categories
      .filter((category) => products.some((product) => product.categoryId === category.id))
      .map((category) => ({ url: `${origin}/cars?category=${category.slug}` })),
    ...products.map((product) => ({
      url: `${origin}/cars/${product.slug}`,
      lastModified: product.updatedAt,
      images: product.image ? [new URL(product.image.url, origin).href] : undefined,
    })),
  ]
}
