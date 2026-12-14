import type { ImageLoaderProps } from 'next/image'

const MEDIA_PREFIX = '/api/media/file/'

/** Зургийн зөвшөөрөгдсөн өргөнүүд. next.config.ts-ийн imageSizes + deviceSizes-тэй ижил байна. */
export const IMAGE_WIDTHS = [320, 480, 640, 800, 1080, 1440] as const
/** Upload хийхэд зураг үүнээс том байхгүй (lib/shrink-image.ts) тул эх файлыг нь өгнө */
export const FULL_IMAGE_WIDTH = 1920

/** Payload-ийн зургийн URL → тухайн өргөнтэй хувилбарын URL (app/img/[width]/[filename]) */
export function resizedImageUrl(src: string, width: number): string {
  // SVG-г жижигсгэх шаардлагагүй
  if (!src.startsWith(MEDIA_PREFIX) || width >= FULL_IMAGE_WIDTH || /\.svg$/i.test(src)) return src
  return `/img/${width}/${src.slice(MEDIA_PREFIX.length)}`
}

/** <img srcset>: next/image ашиглахгүй газарт (<picture>) */
export function imageSrcSet(src: string): string {
  return [...IMAGE_WIDTHS, FULL_IMAGE_WIDTH]
    .map((width) => `${resizedImageUrl(src, width)} ${width}w`)
    .join(', ')
}

/** next/image-ийн loader (next.config.ts → images.loaderFile) */
export default function imageLoader({ src, width }: ImageLoaderProps): string {
  return resizedImageUrl(src, width)
}
