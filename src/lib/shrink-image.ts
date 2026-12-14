const MAX_SIDE = 1920
const QUALITY = 0.82
/** Бусад төрөл (SVG, GIF, WebP, AVIF) хөдөлгөөн, чанараа алдах эсвэл аль хэдийн жижиг тул хөндөхгүй. */
const SHRINKABLE_TYPES = ['image/jpeg', 'image/png']

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY))

/**
 * Зургийг браузер дотор 1920px хүртэл багасгаж WebP болгоно (Workers дээр sharp ажиллахгүй).
 * Багасгаж чадахгүй эсвэл эх файл нь илүү жижиг бол эх файлыг буцаана.
 */
export async function shrinkImage(file: File): Promise<File> {
  if (!SHRINKABLE_TYPES.includes(file.type)) return file

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')
    if (!context) return file
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    let blob = await encode(canvas, 'image/webp')
    // Safari WebP болгож чаддаггүй, оронд нь PNG буцаадаг.
    if (blob?.type !== 'image/webp') blob = await encode(canvas, file.type)
    if (!blob || blob.size >= file.size) return file

    const extension =
      blob.type === 'image/webp' ? '.webp' : (file.name.match(/\.[^.]+$/)?.[0] ?? '')
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + extension, { type: blob.type })
  } catch {
    return file
  }
}
