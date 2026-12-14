import { stat } from 'fs/promises'
import type { CollectionConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { blockDeleteInUse } from '@/hooks/blockDeleteInUse'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Медиа', plural: 'Медиа' },
  admin: {
    group: 'Агуулга',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'updatedAt'],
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
          `Энэ файлыг ${count} баннер ашиглаж байна. Эхлээд баннерын медиаг солино уу.`,
      }),
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Тайлбар (alt)',
      type: 'text',
      required: true,
      admin: { description: 'Зургийг харж чадахгүй хүнд зориулсан товч тайлбар' },
    },
  ],
  upload: {
    // Workers дээр sharp байхгүй тул crop, focalPoint, imageSizes ашиглахгүй.
    crop: false,
    focalPoint: false,
    mimeTypes: ['image/*', 'video/*'],
  },
}
