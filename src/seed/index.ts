import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { getPayload, type Payload, type SanitizedConfig } from 'payload'

import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_DISCOUNT,
  SEED_IN_BOX,
  SEED_PRODUCTS,
  SEED_TESTIMONIALS,
  type SeedCategoryKey,
} from './data'
import { placeholderPng } from './placeholder-png'

/*
 * ЖИШЭЭ өгөгдөл оруулна: `pnpm seed` (payload.config.ts → bin).
 * Зөвхөн хоосон DB-д ажиллана: давхардал, устгалт хийхгүй.
 * Видео баннер: seed-assets/banner.mp4 байвал үүснэ, үгүй бол алгасна.
 */

const VIDEO_PATH = path.resolve(process.cwd(), 'seed-assets/banner.mp4')

async function uploadPng(
  payload: Payload,
  {
    alt,
    name,
    color,
    width,
    height,
  }: { alt: string; name: string; color: string; width: number; height: number },
): Promise<number> {
  const data = placeholderPng(width, height, color)
  const media = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/png', name: `${name}.png`, size: data.length },
  })
  return media.id
}

async function assertEmpty(payload: Payload): Promise<void> {
  const collections = ['categories', 'products', 'discounts', 'banners', 'testimonials'] as const
  for (const collection of collections) {
    const { totalDocs } = await payload.count({ collection })
    if (totalDocs > 0) {
      throw new Error(
        `"${collection}" хоосон биш (${totalDocs}). Seed зөвхөн хоосон DB-д ажиллана — давхардуулахгүйн тулд зогслоо.`,
      )
    }
  }
}

async function seed(payload: Payload): Promise<void> {
  await assertEmpty(payload)
  const log = (message: string) => payload.logger.info(`[seed] ${message}`)

  const categoryIds = {} as Record<SeedCategoryKey, number>
  for (const category of SEED_CATEGORIES) {
    const image = await uploadPng(payload, {
      alt: `Жишээ зураг: ${category.name}`,
      name: `seed-category-${category.key}`,
      color: category.color,
      width: 800,
      height: 600,
    })
    const doc = await payload.create({
      collection: 'categories',
      data: {
        name: category.name,
        // slug нь hook-оор нэрээс үүснэ
        slug: '',
        description: category.description,
        image,
        order: category.order,
      },
    })
    categoryIds[category.key] = doc.id
  }
  log(`${SEED_CATEGORIES.length} ангилал`)

  const productIds: Record<string, number> = {}
  for (const product of SEED_PRODUCTS) {
    const images = [
      await uploadPng(payload, {
        alt: `Жишээ зураг: ${product.title}`,
        name: `product-${product.sku.toLowerCase()}-1`,
        color: product.color,
        width: 1200,
        height: 900,
      }),
      await uploadPng(payload, {
        alt: `Жишээ зураг: ${product.title} (2)`,
        name: `product-${product.sku.toLowerCase()}-2`,
        color: '#27272a',
        width: 1200,
        height: 900,
      }),
    ]
    const doc = await payload.create({
      collection: 'products',
      data: {
        title: product.title,
        slug: '',
        status: 'published',
        isFeatured: product.isFeatured,
        isNew: product.isNew,
        sku: product.sku,
        category: categoryIds[product.category],
        scale: product.scale,
        price: product.price,
        stock: product.stock,
        images,
        shortDescription: product.shortDescription,
        specs: product.specs,
        inBox: SEED_IN_BOX.map((item) => ({ item })),
      },
    })
    productIds[product.sku] = doc.id
  }
  log(`${SEED_PRODUCTS.length} машин`)

  const now = new Date()
  await payload.create({
    collection: 'discounts',
    data: {
      name: SEED_DISCOUNT.name,
      type: SEED_DISCOUNT.type,
      value: SEED_DISCOUNT.value,
      appliesTo: 'categories',
      categories: [categoryIds[SEED_DISCOUNT.category]],
      showBadge: true,
      isActive: true,
      startsAt: now.toISOString(),
      endsAt: new Date(now.getTime() + SEED_DISCOUNT.days * 24 * 60 * 60 * 1000).toISOString(),
    },
  })
  log('1 хямдрал')

  const { color: imageColor, ...imageBanner } = SEED_BANNERS.image
  await payload.create({
    collection: 'banners',
    data: {
      ...imageBanner,
      type: 'image',
      media: await uploadPng(payload, {
        alt: `Жишээ баннер: ${imageBanner.heading}`,
        name: 'seed-banner-image',
        color: imageColor,
        width: 1920,
        height: 1080,
      }),
      isActive: true,
    },
  })
  let bannerCount = 1

  if (existsSync(VIDEO_PATH)) {
    const { color: posterColor, ...videoBanner } = SEED_BANNERS.video
    const data = readFileSync(VIDEO_PATH)
    const video = await payload.create({
      collection: 'media',
      data: { alt: `Жишээ видео: ${videoBanner.heading}` },
      file: { data, mimetype: 'video/mp4', name: 'seed-banner-video.mp4', size: data.length },
    })
    await payload.create({
      collection: 'banners',
      data: {
        ...videoBanner,
        type: 'video',
        media: video.id,
        poster: await uploadPng(payload, {
          alt: `Жишээ poster: ${videoBanner.heading}`,
          name: 'seed-banner-poster',
          color: posterColor,
          width: 1920,
          height: 1080,
        }),
        isActive: true,
      },
    })
    bannerCount++
  } else {
    payload.logger.warn('[seed] seed-assets/banner.mp4 байхгүй тул видео баннер үүсгээгүй')
  }
  log(`${bannerCount} баннер`)

  for (const [index, testimonial] of SEED_TESTIMONIALS.entries()) {
    await payload.create({
      collection: 'testimonials',
      data: {
        name: testimonial.name,
        text: testimonial.text,
        rating: testimonial.rating,
        product: testimonial.productSku ? productIds[testimonial.productSku] : undefined,
        status: 'published',
        showOnHome: true,
        order: index + 1,
      },
    })
  }
  log(`${SEED_TESTIMONIALS.length} сэтгэгдэл`)
}

/** payload CLI-ийн bin script */
export async function script(config: SanitizedConfig): Promise<void> {
  // NODE_ENV=production үед config нь remote (жинхэнэ) D1 руу холбогддог тул хориглоно
  if (process.env.NODE_ENV === 'production') {
    console.error('[seed] Production орчинд ажиллуулахгүй. Зөвхөн локал DB-д зориулсан.')
    process.exit(1)
  }
  const payload = await getPayload({ config })
  let exitCode = 0
  try {
    await seed(payload)
    payload.logger.info('[seed] Дууслаа')
  } catch (error) {
    console.error('[seed] Амжилтгүй:', error instanceof Error ? error.message : error)
    exitCode = 1
  }
  // wrangler-ийн proxy нээлттэй үлддэг тул процессыг шууд хаана
  process.exit(exitCode)
}
