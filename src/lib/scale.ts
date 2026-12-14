/** Масштабгүй бараа (дугуй, батерей, удирдлага гэх мэт). DB-д scale талбар заавал утгатай. */
export const NO_SCALE = 'none'

/** Сайтад харуулах масштаб. Сэлбэг, дагалдах хэрэгсэлд null. */
export function visibleScale(scale: string): string | null {
  return scale === NO_SCALE ? null : scale
}
