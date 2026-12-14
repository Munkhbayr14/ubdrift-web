'use client'

import { toast, useUploadHandlers } from '@payloadcms/ui'
import { useEffect, type ReactNode } from 'react'

import { shrinkImage } from '@/lib/shrink-image'
import { shrinkVideo } from '@/lib/shrink-video'

/** storage-r2 plugin үүнээс том файлыг шалгаж чаддаггүй тул ойлгомжгүй алдаа өгдөг */
const MAX_UPLOAD_MB = 50

/** Видео хөрвүүлэх нь хэдэн арван секунд болдог тул явцыг харуулна */
async function shrinkVideoWithToast(file: File): Promise<File> {
  const id = toast.loading('Видеог багасгаж байна. Энэ цонхыг бүү хаагаарай.')
  try {
    return await shrinkVideo(file, (progress) => {
      toast.loading(
        `Видеог багасгаж байна: ${Math.round(progress * 100)}%. Энэ цонхыг бүү хаагаарай.`,
        { id },
      )
    })
  } catch {
    toast.warning(
      'Видеог багасгаж чадсангүй тул эх файлаар нь оруулж байна. Зарим утсанд тоглохгүй байж магадгүй. Google Chrome ашиглаж үзнэ үү.',
    )
    return file
  } finally {
    toast.dismiss(id)
  }
}

/**
 * Медиа upload-ын handler-ийг ороож, зураг, видеог R2 руу илгээхээс өмнө багасгана. Нэг ба олон
 * файлын upload хоёул энэ handler-аар дамждаг. R2 plugin-ий provider энэ дотор байрладаг тул
 * түүний effect түрүүлж ажиллаж, энд бэлэн handler олдоно.
 */
export function MediaShrinkProvider({ children }: { children: ReactNode }) {
  const { getUploadHandler, setUploadHandler } = useUploadHandlers()

  useEffect(() => {
    const upload = getUploadHandler({ collectionSlug: 'media' })
    if (!upload) return

    setUploadHandler({
      collectionSlug: 'media',
      handler: async ({ file, updateFilename, ...rest }) => {
        const smaller = file.type.startsWith('video/')
          ? await shrinkVideoWithToast(file)
          : await shrinkImage(file)
        const sizeMB = smaller.size / 1024 / 1024
        if (sizeMB > MAX_UPLOAD_MB) {
          throw new Error(
            `Файл хэт том байна (${Math.round(sizeMB)}MB, дээд тал нь ${MAX_UPLOAD_MB}MB). Видеогоо богиносгоод дахин оруулна уу.`,
          )
        }
        if (smaller !== file) updateFilename(smaller.name)
        return upload({ ...rest, file: smaller, updateFilename })
      },
    })
    return () => {
      setUploadHandler({ collectionSlug: 'media', handler: upload })
    }
  }, [getUploadHandler, setUploadHandler])

  return children
}
