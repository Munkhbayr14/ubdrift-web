import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { connection } from 'next/server'
import { getPayload } from 'payload'

import { isActiveNow } from '@/fields/activeWindow'
import type { Banner } from '@/payload-types'

import { asMedia, toStoreImage, type StoreImage } from './media'
import { STOREFRONT_REVALIDATE_SECONDS, STOREFRONT_TAG } from './revalidate'
import { toStoreTestimonial } from './testimonials'

type BannerVideo = { url: string; mimeType: string }

export type HeroSlide = {
  id: number
  heading: string
  subheading: string | null
  cta: { label: string; href: string } | null
} & (
  | { type: 'image'; image: StoreImage; mobileImage: StoreImage | null }
  | { type: 'video'; video: BannerVideo; mobileVideo: BannerVideo | null; poster: string | null }
)

/** Баннер → слайд. Медиа нь устгагдсан баннерыг алгасна. */
function toHeroSlide(banner: Banner): HeroSlide | null {
  const base = {
    id: banner.id,
    heading: banner.heading,
    subheading: banner.subheading || null,
    cta:
      banner.ctaLabel && banner.ctaLink ? { label: banner.ctaLabel, href: banner.ctaLink } : null,
  }

  if (banner.type === 'video') {
    const toVideo = (value: Banner['media'] | Banner['mobileMedia']): BannerVideo | null => {
      const media = asMedia(value)
      return media ? { url: media.url!, mimeType: media.mimeType ?? 'video/mp4' } : null
    }
    const video = toVideo(banner.media)
    return video
      ? {
          ...base,
          type: 'video',
          video,
          mobileVideo: toVideo(banner.mobileMedia),
          poster: toStoreImage(banner.poster)?.url ?? null,
        }
      : null
  }

  const image = toStoreImage(banner.media)
  return image
    ? { ...base, type: 'image', image, mobileImage: toStoreImage(banner.mobileMedia) }
    : null
}

const loadHomeContent = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [home, banners, testimonials] = await Promise.all([
      payload.findGlobal({ slug: 'home-page', depth: 0 }),
      payload.find({
        collection: 'banners',
        where: { isActive: { equals: true } },
        sort: 'order',
        depth: 1,
        pagination: false,
      }),
      payload.find({
        collection: 'testimonials',
        where: { showOnHome: { equals: true }, status: { equals: 'published' } },
        sort: ['order', '-createdAt'],
        depth: 1,
        limit: 12,
      }),
    ])
    return {
      home,
      banners: banners.docs.map((banner) => ({
        isActive: banner.isActive,
        startsAt: banner.startsAt,
        endsAt: banner.endsAt,
        slide: toHeroSlide(banner),
      })),
      testimonials: testimonials.docs.map(toStoreTestimonial),
    }
  },
  ['home'],
  { tags: [STOREFRONT_TAG], revalidate: STOREFRONT_REVALIDATE_SECONDS },
)

/** Нүүр хуудасны агуулга: баннер (одоо идэвхтэй), хэсгүүдийн тохиргоо, сэтгэгдэл. */
export async function getHomeContent() {
  await connection()
  const { home, banners, testimonials } = await loadHomeContent()
  const now = new Date()
  return {
    home,
    testimonials,
    slides: banners
      .filter((banner) => isActiveNow(banner, now))
      .map((banner) => banner.slide)
      .filter((slide) => slide !== null),
  }
}
