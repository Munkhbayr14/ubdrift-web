import type { Testimonial } from '@/payload-types'

import { toStoreImage, type StoreImage } from './media'

export type StoreTestimonial = {
  id: number
  name: string
  text: string
  rating: number
  avatar: StoreImage | null
  product: { title: string; slug: string } | null
}

export function toStoreTestimonial(testimonial: Testimonial): StoreTestimonial {
  const product =
    testimonial.product && typeof testimonial.product === 'object' ? testimonial.product : null
  return {
    id: testimonial.id,
    name: testimonial.name,
    text: testimonial.text,
    rating: testimonial.rating,
    avatar: toStoreImage(testimonial.avatar),
    // Ноорог машины холбоосыг нийтэд гаргахгүй
    product:
      product?.status === 'published' && product.slug
        ? { title: product.title, slug: product.slug }
        : null,
  }
}
