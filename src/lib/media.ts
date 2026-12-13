import type { Media } from '@/payload-types'

/** Хуудас, клиент компонент руу явах зургийн хамгийн бага мэдээлэл */
export type StoreImage = { url: string; alt: string; width: number; height: number }

export function asMedia(value: number | Media | null | undefined): Media | null {
  return value && typeof value === 'object' && value.url ? value : null
}

export function toStoreImage(value: number | Media | null | undefined): StoreImage | null {
  const media = asMedia(value)
  return media
    ? {
        url: media.url!,
        alt: media.alt,
        width: media.width ?? 1200,
        height: media.height ?? 900,
      }
    : null
}
