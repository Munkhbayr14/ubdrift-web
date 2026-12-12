import type { CollectionConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { integerField } from '@/fields/integer'
import { slugField } from '@/fields/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Ангилал', plural: 'Ангилал' },
  admin: {
    group: 'Дэлгүүр',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order'],
  },
  defaultSort: 'order',
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      label: 'Нэр',
      type: 'text',
      required: true,
    },
    slugField('name'),
    {
      name: 'description',
      label: 'Тайлбар',
      type: 'textarea',
    },
    {
      name: 'image',
      label: 'Зураг',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
    },
    integerField({
      name: 'order',
      label: 'Дараалал',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Бага тоо түрүүнд харагдана' },
    }),
  ],
}
