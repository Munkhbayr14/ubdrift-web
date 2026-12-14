'use client'

import { useUploadHandlers } from '@payloadcms/ui'
import { useEffect, type ReactNode } from 'react'

import { shrinkImage } from '@/lib/shrink-image'

/**
 * Медиа upload-ын handler-ийг ороож, зургийг R2 руу илгээхээс өмнө багасгана. Нэг ба олон файлын
 * upload хоёул энэ handler-аар дамждаг. R2 plugin-ий provider энэ дотор байрладаг тул түүний
 * effect түрүүлж ажиллаж, энд бэлэн handler олдоно.
 */
export function ImageShrinkProvider({ children }: { children: ReactNode }) {
  const { getUploadHandler, setUploadHandler } = useUploadHandlers()

  useEffect(() => {
    const upload = getUploadHandler({ collectionSlug: 'media' })
    if (!upload) return

    setUploadHandler({
      collectionSlug: 'media',
      handler: async ({ file, updateFilename, ...rest }) => {
        const image = await shrinkImage(file)
        if (image !== file) updateFilename(image.name)
        return upload({ ...rest, file: image, updateFilename })
      },
    })
    return () => {
      setUploadHandler({ collectionSlug: 'media', handler: upload })
    }
  }, [getUploadHandler, setUploadHandler])

  return children
}
