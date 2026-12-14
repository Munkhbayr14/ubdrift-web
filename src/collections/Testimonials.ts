import type { Access, CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { integerField } from '@/fields/integer'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'

/** Нийтэд зөвхөн нүүр хуудсанд харуулахаар сонгосон сэтгэгдэл. */
const readShownOrAdmin: Access = ({ req }) => (req.user ? true : { showOnHome: { equals: true } })

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Сэтгэгдэл', plural: 'Сэтгэгдлүүд' },
  admin: {
    group: 'Нүүр хуудас',
    description:
      'Худалдан авагчийн сэтгэгдэл. "Нүүр хуудсанд харуулах"-ыг чагталбал нүүрт, машин сонговол тэр машины хуудсанд харагдана.',
    preview: () => '/#testimonials',
    useAsTitle: 'name',
    defaultColumns: ['name', 'rating', 'product', 'showOnHome', 'order'],
    hideAPIURL: true,
  },
  defaultSort: 'order',
  access: {
    read: readShownOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateCollectionHooks,
  fields: [
    {
      name: 'name',
      label: 'Худалдан авагчийн нэр',
      type: 'text',
      required: true,
    },
    {
      name: 'text',
      label: 'Сэтгэгдэл',
      type: 'textarea',
      required: true,
    },
    integerField({
      name: 'rating',
      label: 'Хэдэн од (1–5)',
      required: true,
      min: 1,
      max: 5,
      defaultValue: 5,
    }),
    {
      name: 'avatar',
      label: 'Хүний зураг (заавал биш)',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
    },
    {
      name: 'product',
      label: 'Авсан машин (заавал биш)',
      type: 'relationship',
      relationTo: 'products',
    },
    {
      name: 'showOnHome',
      label: 'Нүүр хуудсанд харуулах',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Чагтлаагүй бол нүүр хуудсанд гарахгүй',
      },
    },
    integerField({
      name: 'order',
      label: 'Дараалал',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Бага тоо түрүүнд харагдана' },
    }),
  ],
}
