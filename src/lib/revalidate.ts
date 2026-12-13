import { revalidateTag } from 'next/cache'

/**
 * Дэлгүүрийн бүх кэшэлсэн өгөгдөл (бараа, хямдрал, баннер, сэтгэгдэл, тохиргоо) нэг tag-тай.
 * Барааны үнэ, зураг, ангилал хоорондоо хамааралтай тул аль нэг нь өөрчлөгдөхөд бүгдийг шинэчилнэ.
 */
export const STOREFRONT_TAG = 'storefront'

/** Сүлжээ/CLI-аас DB шууд өөрчлөгдсөн үеийн нөөц хугацаа (секунд). Admin-ий өөрчлөлт шууд харагдана. */
export const STOREFRONT_REVALIDATE_SECONDS = 300

export function revalidateStorefront(): void {
  try {
    revalidateTag(STOREFRONT_TAG, { expire: 0 })
  } catch {
    // Next-ийн хүсэлтээс гадуур (`pnpm seed` зэрэг CLI) кэш байхгүй
  }
}
