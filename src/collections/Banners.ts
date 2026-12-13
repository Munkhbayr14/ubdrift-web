import type { Access, CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { activeNowWhere, activeWindowFields } from '@/fields/activeWindow'
import { integerField } from '@/fields/integer'
import { linkField } from '@/fields/link'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'

/** Нийтэд зөвхөн одоо идэвхтэй баннер. */
const readActiveOrAdmin: Access = ({ req }) => (req.user ? true : activeNowWhere())

type BannerSiblingData = { type?: 'image' | 'video' }

export const Banners: CollectionConfig = {
  slug: 'banners',
  labels: { singular: 'Баннер', plural: 'Баннерууд' },
  admin: {
    group: 'Нүүр хуудас',
    description:
      'Нүүр хуудасны хамгийн дээд зураг/видео. Олон баннер идэвхтэй бол ээлжлэн харагдана. Зураг 1920×900 орчим, гар утсанд 900×1200 орчим байвал тохиромжтой.',
    preview: () => '/',
    useAsTitle: 'heading',
    defaultColumns: ['heading', 'media', 'type', 'isActive', 'order', 'startsAt', 'endsAt'],
  },
  defaultSort: 'order',
  access: {
    read: readActiveOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateCollectionHooks,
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
        linkField({
          name: 'ctaLink',
          label: 'Товчны холбоос',
          description: 'Жишээ: /cars/toyota-ae86 эсвэл https://...',
        }),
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
