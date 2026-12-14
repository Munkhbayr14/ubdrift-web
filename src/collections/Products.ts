import type { Access, CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { integerField, moneyField } from '@/fields/integer'
import { slugField } from '@/fields/slug'
import { uniqueText } from '@/fields/unique'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'
import { NO_SCALE } from '@/lib/scale'
import { slugify } from '@/lib/slugify'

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
    description: 'Сайтад зарагдах машинууд. "Нуусан" машин зөвхөн танд харагдана.',
    defaultColumns: ['title', 'price', 'stock', 'status', 'category'],
    hideAPIURL: true,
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
      name: 'status',
      label: 'Сайтад харагдах уу?',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [
        { label: 'Нуусан (бэлдэж байна)', value: 'draft' },
        { label: 'Сайтад харагдана', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Бэлэн болмогц "Сайтад харагдана" болгоод хадгална',
        components: { Cell: '@/components/admin/Cells#ProductStatusCell' },
      },
    },
    {
      name: 'isFeatured',
      label: 'Онцлох машин',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar', description: 'Нүүр хуудасны "Онцлох" хэсэгт гарна' },
    },
    {
      name: 'isNew',
      label: 'Шинэ машин',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description: '"Шинэ" тэмдэгтэй болж, нүүр хуудасны "Шинэ" хэсэгт гарна',
      },
    },
    // Хэсгийн нэрэнд таслал бүү хэрэглэ: Payload алдааны жагсаалтад замыг таслалаар салгадаг
    {
      label: 'Нэр ба үнэ',
      type: 'collapsible',
      fields: [
        {
          name: 'title',
          label: 'Машины нэр',
          type: 'text',
          required: true,
          admin: { components: { Cell: '@/components/admin/Cells#ProductCell' } },
        },
        {
          type: 'row',
          fields: [
            moneyField({
              name: 'price',
              label: 'Үнэ (₮)',
              required: true,
              admin: {
                description: 'Хямдралгүй үнэ. Таслал өөрөө тавигдана.',
                components: { Cell: '@/components/admin/MoneyCell#MoneyCell' },
              },
            }),
            integerField({
              name: 'stock',
              label: 'Үлдэгдэл (ширхэг)',
              required: true,
              defaultValue: 0,
              admin: {
                description: 'Зарагдах бүрт өөрөө хасагдана. 0 бол сайтад "Дууссан"',
                components: { Cell: '@/components/admin/Cells#StockCell' },
              },
            }),
          ],
        },
        {
          type: 'row',
          fields: [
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
              label: 'Хэмжээ (масштаб)',
              type: 'select',
              required: true,
              options: [
                ...PRODUCT_SCALES.map((scale) => ({ label: scale, value: scale })),
                { label: 'Масштабгүй (сэлбэг, дагалдах)', value: NO_SCALE },
              ],
            },
          ],
        },
      ],
    },
    {
      label: 'Зураг ба видео',
      type: 'collapsible',
      fields: [
        {
          name: 'images',
          label: 'Зургууд',
          type: 'upload',
          relationTo: 'media',
          hasMany: true,
          required: true,
          minRows: 1,
          filterOptions: { mimeType: { contains: 'image' } },
          admin: {
            description: 'Эхний зураг нь каталогт харагдана. Чирж дарааллыг нь солино.',
          },
        },
        {
          name: 'video',
          label: 'Видео (заавал биш)',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'video' } },
        },
      ],
    },
    {
      label: 'Тайлбар ба үзүүлэлт',
      type: 'collapsible',
      fields: [
        {
          name: 'shortDescription',
          label: 'Товч тайлбар',
          type: 'textarea',
          maxLength: 300,
          admin: { description: 'Үнийн доор харагдах 1–2 өгүүлбэр' },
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
              'Нэг мөрөнд нэг үзүүлэлт бичнэ. Эхний 3 нь үнийн доор, бүгд доорх хүснэгтэд гарна.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  label: 'Үзүүлэлтийн нэр',
                  type: 'text',
                  required: true,
                  admin: { placeholder: 'Жишээ: Хурд' },
                },
                {
                  name: 'value',
                  label: 'Утга',
                  type: 'text',
                  required: true,
                  admin: { placeholder: 'Жишээ: 25 км/ц' },
                },
              ],
            },
          ],
        },
        {
          name: 'inBox',
          label: 'Хайрцагт юу байгаа вэ',
          labels: { singular: 'Зүйл', plural: 'Зүйлс' },
          type: 'array',
          admin: { description: 'Жишээ: Удирдлага, цэнэглэгч, батерей' },
          fields: [{ name: 'item', label: 'Зүйл', type: 'text', required: true }],
        },
      ],
    },
    {
      label: 'Нэмэлт (заавал биш)',
      type: 'collapsible',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'relatedProducts',
          label: 'Хамт санал болгох машинууд',
          type: 'relationship',
          relationTo: 'products',
          hasMany: true,
          filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
          admin: { description: 'Хоосон бол ижил ангиллын машинууд гарна' },
        },
        slugField('title'),
        {
          name: 'sku',
          label: 'Барааны код (SKU)',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          validate: uniqueText('sku', 'Энэ код аль хэдийн ашиглагдсан байна'),
          admin: {
            className: 'auto-filled',
            description: 'Өөрийн дотоод код. Хоосон үлдээвэл нэрээс автоматаар үүснэ.',
          },
          hooks: {
            beforeValidate: [
              ({ value, siblingData }) => {
                if (typeof value === 'string' && value.trim()) return value.trim()
                const title = siblingData?.title
                return typeof title === 'string' ? slugify(title).toUpperCase() : value
              },
            ],
          },
        },
      ],
    },
  ],
}
