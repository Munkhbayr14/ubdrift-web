import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { DeliveryInfo } from '@/components/shop/DeliveryInfo'
import { Gallery, type GallerySlide } from '@/components/shop/Gallery'
import { ProductCard } from '@/components/shop/ProductCard'
import { PurchasePanel } from '@/components/shop/PurchasePanel'
import { StockStatus } from '@/components/shop/StockStatus'
import { Badge } from '@/components/ui/Badge'
import { Container } from '@/components/ui/Container'
import { StarIcon } from '@/components/ui/icons'
import { Price } from '@/components/ui/Price'
import { SectionHeading } from '@/components/ui/SectionHeading'
import {
  asCategory,
  asMedia,
  getCatalog,
  getProductBySlug,
  getProductTestimonials,
  pickRelatedProducts,
} from '@/lib/catalog'
import { formatMoney } from '@/lib/format'
import { resolveProductPrice } from '@/lib/pricing'
import { getSiteSettings } from '@/lib/site-settings'
import { getSiteOrigin } from '@/lib/site-url'
import type { Product } from '@/payload-types'

type CarPageProps = { params: Promise<{ slug: string }> }

function describe(product: Product): string {
  return (
    product.shortDescription ||
    `${product.title} — ${product.scale} масштабын RC машин. Үнэ, үзүүлэлт, хүргэлтийн мэдээлэл.`
  )
}

function gallerySlides(product: Product): GallerySlide[] {
  const images = (product.images ?? []).map(asMedia).filter((media) => media !== null)
  const slides: GallerySlide[] = images.map((image) => ({
    kind: 'image',
    src: image.url!,
    alt: image.alt,
    width: image.width ?? 1200,
    height: image.height ?? 900,
  }))
  const video = asMedia(product.video)
  if (video) {
    slides.push({
      kind: 'video',
      src: video.url!,
      mimeType: video.mimeType ?? 'video/mp4',
      alt: video.alt,
      poster: slides[0]?.src,
    })
  }
  return slides
}

export async function generateMetadata({ params }: CarPageProps): Promise<Metadata> {
  const { slug } = await params
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()])
  if (!product) return { title: 'Машин олдсонгүй' }

  const image = asMedia(product.images?.[0])
  const description = describe(product)
  return {
    title: product.title,
    description,
    alternates: { canonical: `/cars/${slug}` },
    openGraph: {
      type: 'website',
      locale: 'mn_MN',
      siteName: settings.shopName || undefined,
      url: `/cars/${slug}`,
      title: product.title,
      description,
      images: image
        ? [
            {
              url: image.url!,
              width: image.width ?? undefined,
              height: image.height ?? undefined,
              alt: image.alt,
            },
          ]
        : undefined,
    },
  }
}

export default async function CarPage({ params }: CarPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const [catalog, testimonials, settings, origin] = await Promise.all([
    getCatalog(),
    getProductTestimonials(product.id),
    getSiteSettings(),
    getSiteOrigin(),
  ])

  // Үнийг үргэлж server дээр pricing.ts-ээр тооцно
  const pricing = resolveProductPrice(product, catalog.discounts)
  const category = asCategory(product.category)
  const slides = gallerySlides(product)
  const specs = product.specs ?? []
  const inBox = product.inBox ?? []
  const soldOut = product.stock <= 0
  const hasDescription = Boolean(product.description?.root?.children?.length)
  const related = pickRelatedProducts(catalog.products, {
    id: product.id,
    categoryId: category?.id ?? null,
    relatedIds: (product.relatedProducts ?? []).map((p) => (typeof p === 'number' ? p : p.id)),
  })
  const chips = [
    { label: 'Масштаб', value: product.scale },
    ...specs.slice(0, 3).map((spec) => ({ label: spec.label, value: spec.value })),
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    sku: product.sku,
    description: describe(product),
    image: slides
      .filter((slide) => slide.kind === 'image')
      .map((slide) => new URL(slide.src, origin).href),
    ...(category ? { category: category.name } : {}),
    offers: {
      '@type': 'Offer',
      url: `${origin}/cars/${slug}`,
      priceCurrency: 'MNT',
      price: pricing.finalPrice,
      availability: soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        // "<" тэмдгийг escape хийж </script>-ээр тасрахаас сэргийлнэ
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <Container className="py-6 lg:py-10">
        <nav aria-label="Замын заалт" className="mb-5 text-sm text-fg-muted">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link href="/cars" className="transition-colors hover:text-fg">
                Машинууд
              </Link>
            </li>
            {category?.slug ? (
              <li className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                <Link
                  href={`/cars?category=${category.slug}`}
                  className="transition-colors hover:text-fg"
                >
                  {category.name}
                </Link>
              </li>
            ) : null}
            <li className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="truncate text-fg">
                {product.title}
              </span>
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          <Gallery slides={slides} title={product.title} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-col gap-5">
              <div>
                {soldOut || pricing.discountLabel || product.isNew ? (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {soldOut ? <Badge variant="soldout" /> : null}
                    {!soldOut && pricing.discountLabel ? (
                      <Badge variant="sale">{pricing.discountLabel}</Badge>
                    ) : null}
                    {!soldOut && product.isNew ? <Badge variant="new" /> : null}
                  </div>
                ) : null}
                <h1 className="font-display text-2xl leading-tight font-semibold text-balance sm:text-3xl">
                  {product.title}
                </h1>
                <p className="mt-2 text-sm text-fg-muted">SKU: {product.sku}</p>
              </div>

              <div className="flex flex-col gap-2">
                <Price price={pricing.price} finalPrice={pricing.finalPrice} size="lg" />
                {pricing.discountAmount > 0 ? (
                  <p className="text-sm font-semibold text-sale">
                    Хэмнэлт: {formatMoney(pricing.discountAmount)}
                  </p>
                ) : null}
                <StockStatus stock={product.stock} />
              </div>

              <ul className="flex flex-wrap gap-2" aria-label="Гол үзүүлэлтүүд">
                {chips.map((chip) => (
                  <li
                    key={chip.label}
                    className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
                  >
                    <span className="block text-xs text-fg-muted">{chip.label}</span>
                    <span className="font-semibold">{chip.value}</span>
                  </li>
                ))}
              </ul>

              {product.shortDescription ? (
                <p className="text-fg-muted text-pretty">{product.shortDescription}</p>
              ) : null}

              <PurchasePanel
                productId={product.id}
                title={product.title}
                price={pricing.price}
                finalPrice={pricing.finalPrice}
                stock={product.stock}
              />

              <DeliveryInfo delivery={settings.delivery} />
            </div>
          </div>
        </div>

        <div className="mt-section grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          {hasDescription ? (
            <section aria-labelledby="description-heading">
              <h2 id="description-heading" className="mb-4 font-display text-xl font-semibold">
                Тайлбар
              </h2>
              <RichText data={product.description!} className="rich-text max-w-prose" />
            </section>
          ) : null}

          <div className={hasDescription ? 'flex flex-col gap-12' : 'contents'}>
            <section aria-labelledby="specs-heading">
              <h2 id="specs-heading" className="mb-4 font-display text-xl font-semibold">
                Үзүүлэлт
              </h2>
              <table className="w-full overflow-hidden rounded-lg border border-line text-sm">
                <tbody className="divide-y divide-line">
                  {[
                    { label: 'Масштаб', value: product.scale },
                    ...(category ? [{ label: 'Ангилал', value: category.name }] : []),
                    ...specs.map((spec) => ({ label: spec.label, value: spec.value })),
                    { label: 'SKU', value: product.sku },
                  ].map((row) => (
                    <tr key={row.label} className="even:bg-surface">
                      <th
                        scope="row"
                        className="w-2/5 px-4 py-3 text-left font-medium text-fg-muted"
                      >
                        {row.label}
                      </th>
                      <td className="px-4 py-3 font-semibold">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {inBox.length > 0 ? (
              <section aria-labelledby="inbox-heading">
                <h2 id="inbox-heading" className="mb-4 font-display text-xl font-semibold">
                  Хайрцагт юу байгаа вэ
                </h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {inBox.map((row) => (
                    <li
                      key={row.id ?? row.item}
                      className="flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3 text-sm font-medium"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      {row.item}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>

        {testimonials.length > 0 ? (
          <section aria-labelledby="reviews-heading" className="mt-section">
            <SectionHeading id="reviews-heading" title="Худалдан авагчдын сэтгэгдэл" />
            <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {testimonials.map((testimonial) => (
                <li
                  key={testimonial.id}
                  className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5"
                >
                  <p
                    role="img"
                    className="flex gap-0.5 text-accent"
                    aria-label={`5-аас ${testimonial.rating} од`}
                  >
                    {Array.from({ length: 5 }, (_, i) => (
                      <StarIcon
                        key={i}
                        className={i < testimonial.rating ? 'size-4' : 'size-4 text-line-strong'}
                      />
                    ))}
                  </p>
                  <blockquote className="flex-1 text-pretty">{testimonial.text}</blockquote>
                  <p className="text-sm font-semibold">{testimonial.name}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section aria-labelledby="related-heading" className="mt-section">
            <SectionHeading
              id="related-heading"
              title="Төстэй машинууд"
              action={
                category?.slug
                  ? { label: 'Бүгдийг үзэх', href: `/cars?category=${category.slug}` }
                  : undefined
              }
            />
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <li key={item.id} className="flex">
                  <ProductCard product={item} className="w-full" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </>
  )
}
