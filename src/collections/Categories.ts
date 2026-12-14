import type { CollectionConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { integerField } from '@/fields/integer'
import { slugField } from '@/fields/slug'
import { blockDeleteInUse } from '@/hooks/blockDeleteInUse'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Ангилал', plural: 'Ангилал' },
  admin: {
    group: 'Дэлгүүр',
    useAsTitle: 'name',
    description: 'Сайтын "Ангилал" хуудас болон машин хайх шүүлтүүрт харагдана.',
    defaultColumns: ['name', 'image', 'order'],
    hideAPIURL: true,
  },
  defaultSort: 'order',
  access: {
    read: anyone,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    ...revalidateCollectionHooks,
    beforeDelete: [
      blockDeleteInUse({
        collection: 'products',
        where: (id) => ({ category: { equals: id } }),
        message: (count) =>
          `Энэ ангилалд ${count} машин байна. Эхлээд машинуудыг өөр ангилалд шилжүүлнэ үү.`,
      }),
    ],
  },
  fields: [
    {
      name: 'name',
      label: 'Нэр',
      type: 'text',
      required: true,
    },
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
      admin: {
        description: 'Дөрвөлжин зураг хамгийн тохиромжтой. Машин нь голдоо байвал таслагдахгүй.',
      },
    },
    slugField('name'),
    integerField({
      name: 'order',
      label: 'Дараалал',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Бага тоо түрүүнд харагдана' },
    }),
  ],
}
