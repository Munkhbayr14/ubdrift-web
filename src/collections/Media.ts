import type { CollectionConfig } from 'payload'

import { anyone, isAdmin } from '@/access'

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
