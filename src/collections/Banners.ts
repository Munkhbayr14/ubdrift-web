import type { Access, CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { activeNowWhere, activeWindowFields } from '@/fields/activeWindow'
import { integerField } from '@/fields/integer'

/** Нийтэд зөвхөн одоо идэвхтэй баннер. */
const readActiveOrAdmin: Access = ({ req }) => (req.user ? true : activeNowWhere())

type BannerSiblingData = { type?: 'image' | 'video' }

export const Banners: CollectionConfig = {
  slug: 'banners',
  labels: { singular: 'Баннер', plural: 'Баннерууд' },
  admin: {
    group: 'Агуулга',
    useAsTitle: 'heading',
    defaultColumns: ['heading', 'type', 'isActive', 'order', 'startsAt', 'endsAt'],
  },
  defaultSort: 'order',
  access: {
    read: readActiveOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'type',
      label: 'Төрөл',
      type: 'select',
      required: true,
      defaultValue: 'image',
      options: [
        { label: 'Зураг', value: 'image' },
        { label: 'Видео', value: 'video' },
      ],
    },
    {
      name: 'media',
      label: 'Медиа (desktop)',
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: ({ siblingData }) => ({
        mimeType: {
          contains: (siblingData as BannerSiblingData)?.type === 'video' ? 'video' : 'image',
        },
      }),
    },
    {
      name: 'mobileMedia',
      label: 'Медиа (гар утас)',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Хоосон бол desktop медиа ашиглагдана' },
      filterOptions: ({ siblingData }) => ({
        mimeType: {
          contains: (siblingData as BannerSiblingData)?.type === 'video' ? 'video' : 'image',
        },
      }),
    },
    {
      name: 'poster',
      label: 'Poster зураг',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description: 'Видео ачаалагдах хүртэл харагдах зураг',
        condition: (_, siblingData) => (siblingData as BannerSiblingData)?.type === 'video',
      },
    },
    {
      name: 'heading',
      label: 'Гарчиг',
      type: 'text',
      required: true,
    },
    {
      name: 'subheading',
      label: 'Дэд гарчиг',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', label: 'Товчны текст', type: 'text' },
        {
          name: 'ctaLink',
          label: 'Товчны холбоос',
          type: 'text',
          admin: { description: 'Жишээ: /products/toyota-ae86 эсвэл https://...' },
        },
      ],
    },
    integerField({
      name: 'order',
      label: 'Дараалал',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Бага тоо түрүүнд харагдана' },
    }),
    ...activeWindowFields,
  ],
}
