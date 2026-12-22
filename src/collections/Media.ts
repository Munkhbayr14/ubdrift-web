import { stat } from 'fs/promises'
import type { CollectionConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { blockDeleteInUse } from '@/hooks/blockDeleteInUse'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'
import { resizedImageUrl } from '@/lib/image-loader'

/** Тайлбаргүй оруулсан зургийн alt. Олон зураг зэрэг оруулахад бүрд нь бичихийг шаардахгүй. */
const DEFAULT_ALT = 'RC машин'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Зураг, видео', plural: 'Зураг, видео' },
  admin: {
    group: 'Систем',
    description:
      'Сайтад ашигласан бүх зураг, видео. Оруулахад өөрөө багасдаг тул утсаараа авсан файлаа шууд оруулж болно.',
    hideAPIURL: true,
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    ...revalidateCollectionHooks,
    beforeChange: [
      // Браузер зургийг багасгаж илгээдэг ч Payload эх файлын хэмжээг бүртгэдэг тул бодит хэмжээг авна.
      async ({ data, req }) => {
        const path = req.file?.tempFilePath
        return path ? { ...data, filesize: (await stat(path)).size } : data
      },
    ],
    beforeDelete: [
      blockDeleteInUse({
        collection: 'banners',
        where: (id) => ({ media: { equals: id } }),
        message: (count) =>
          `Энэ файлыг ${count} баннер ашиглаж байна. Эхлээд баннерын зураг, видеог солино уу.`,
      }),
      // DB зөвшөөрдөг ч машин зураггүй үлдэж, дахин хадгалагдахгүй болно
      blockDeleteInUse({
        collection: 'products',
        where: (id) => ({ images: { equals: id } }),
        message: (count) =>
          `Энэ зургийг ${count} машин ашиглаж байна. Эхлээд машины зургийг солино уу.`,
      }),
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Тайлбар',
      type: 'text',
      required: true,
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === 'string' && value.trim() ? value.trim() : DEFAULT_ALT),
        ],
      },
      admin: {
        className: 'auto-filled',
        description:
          'Хоосон орхиж болно. Бичвэл Google хайлтад тустай. Жишээ: Улаан drift машин урд талаас',
      },
    },
  ],
  upload: {
    // Workers дээр sharp байхгүй тул crop, focalPoint, imageSizes ашиглахгүй.
    crop: false,
    focalPoint: false,
    mimeTypes: ['image/*', 'video/*'],
    // Жагсаалтад бүтэн хэмжээний зураг татахгүй
    adminThumbnail: ({ doc }) =>
      typeof doc.url === 'string' && String(doc.mimeType).startsWith('image/')
        ? resizedImageUrl(doc.url, 320)
        : null,
    // Видео, бүтэн хэмжээний зургийг зочин хуудас солих бүрт дахин татахгүй
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=604800')
      return headers
    },
  },
}
