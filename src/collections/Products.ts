import type { Access, CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { integerField } from '@/fields/integer'
import { slugField } from '@/fields/slug'
import { uniqueText } from '@/fields/unique'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'

export const PRODUCT_SCALES = [
  '1:8',
  '1:10',
  '1:12',
  '1:14',
  '1:16',
  '1:18',
  '1:24',
  '1:28',
  '1:43',
] as const

/** Нийтэд зөвхөн нийтлэгдсэн бараа; admin бүгдийг харна. */
const readPublishedOrAdmin: Access = ({ req }) => {
  if (req.user) return true
  return { status: { equals: 'published' } }
}

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Машин', plural: 'Машинууд' },
  admin: {
    group: 'Дэлгүүр',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'price', 'stock', 'status', 'isFeatured', 'isNew'],
    listSearchableFields: ['title', 'sku', 'slug'],
    // Зөвхөн нийтлэгдсэн машин сайтад нээгдэнэ
    preview: (doc) =>
      doc.status === 'published' && typeof doc.slug === 'string' ? `/cars/${doc.slug}` : null,
  },
  access: {
    read: readPublishedOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateCollectionHooks,
  fields: [
    {
      name: 'title',
      label: 'Нэр',
      type: 'text',
      required: true,
    },
    slugField('title'),
    {
      name: 'status',
      label: 'Төлөв',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [
        { label: 'Ноорог', value: 'draft' },
        { label: 'Нийтлэгдсэн', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Зөвхөн "Нийтлэгдсэн" машин сайтад харагдана',
      },
    },
    {
      name: 'isFeatured',
      label: 'Онцлох',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar', description: 'Нүүр хуудасны "Онцлох" хэсэгт' },
    },
    {
      name: 'isNew',
      label: 'Шинэ',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar', description: 'Нүүр хуудасны "Шинэ" хэсэгт, "Шинэ" тэмдэгтэй' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sku',
          label: 'SKU',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          validate: uniqueText('sku', 'Энэ SKU аль хэдийн ашиглагдсан байна'),
        },
        {
          name: 'category',
          label: 'Ангилал',
          type: 'relationship',
          relationTo: 'categories',
          required: true,
          index: true,
        },
        {
          name: 'scale',
          label: 'Масштаб',
          type: 'select',
          required: true,
          options: PRODUCT_SCALES.map((scale) => ({ label: scale, value: scale })),
        },
      ],
    },
    {
      type: 'row',
      fields: [
        integerField({
          name: 'price',
          label: 'Үнэ (₮)',
          required: true,
          admin: { description: 'Бүхэл төгрөгөөр, хямдралгүй үнэ' },
        }),
        integerField({
          name: 'stock',
          label: 'Үлдэгдэл',
          required: true,
          defaultValue: 0,
        }),
      ],
    },
    {
      name: 'images',
      label: 'Зургууд',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: 'Эхний зураг нүүр зураг болно. Чирж дарааллыг өөрчилнө.' },
    },
    {
      name: 'video',
      label: 'Видео',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
    },
    {
      name: 'shortDescription',
      label: 'Товч тайлбар',
      type: 'textarea',
      maxLength: 300,
    },
    {
      name: 'description',
      label: 'Дэлгэрэнгүй тайлбар',
      type: 'richText',
    },
    {
      name: 'specs',
      label: 'Үзүүлэлтүүд',
      labels: { singular: 'Үзүүлэлт', plural: 'Үзүүлэлтүүд' },
      type: 'array',
      admin: {
        description:
          'Жишээ: Хөтлөгч — RWD, Хурд — 25 км/ц, Батерей — 7.4V 1500mAh, Цэнэглэх хугацаа, Ажиллах хугацаа, Гироскоп, Нас',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Нэр', type: 'text', required: true },
            { name: 'value', label: 'Утга', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'inBox',
      label: 'Хайрцагт багтсан зүйлс',
      labels: { singular: 'Зүйл', plural: 'Зүйлс' },
      type: 'array',
      fields: [{ name: 'item', label: 'Зүйл', type: 'text', required: true }],
    },
    {
      name: 'relatedProducts',
      label: 'Холбоотой машинууд',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
  ],
}
