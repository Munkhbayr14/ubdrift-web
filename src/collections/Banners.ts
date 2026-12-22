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
      'Нүүр хуудасны хамгийн дээд талын том зураг эсвэл видео. Хэд хэдэн баннер идэвхтэй бол ээлжлэн харагдана.',
    preview: () => '/',
    useAsTitle: 'heading',
    defaultColumns: ['heading', 'media', 'isActive', 'order'],
    hideAPIURL: true,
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
      label: 'Зураг уу, видео юу?',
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
      label: 'Компьютерт харагдах зураг, видео',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: { description: 'Хэвтээ байрлалтай, 1920×900 орчим' },
      filterOptions: ({ siblingData }) => ({
        mimeType: {
          contains: (siblingData as BannerSiblingData)?.type === 'video' ? 'video' : 'image',
        },
      }),
    },
    {
      name: 'mobileMedia',
      label: 'Гар утсанд харагдах зураг, видео (заавал биш)',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Босоо байрлалтай, 900×1200 орчим. Хоосон бол дээрхийг ашиглана.' },
      filterOptions: ({ siblingData }) => ({
        mimeType: {
          contains: (siblingData as BannerSiblingData)?.type === 'video' ? 'video' : 'image',
        },
      }),
    },
    {
      name: 'poster',
      label: 'Видео ачаалагдах хүртэл харагдах зураг',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        condition: (_, siblingData) => (siblingData as BannerSiblingData)?.type === 'video',
      },
    },
    {
      name: 'heading',
      label: 'Том гарчиг',
      type: 'text',
      required: true,
    },
    {
      name: 'subheading',
      label: 'Гарчгийн доорх текст',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        { name: 'ctaLabel', label: 'Товч дээрх бичиг', type: 'text' },
        linkField({
          name: 'ctaLink',
          label: 'Товч дарахад очих хуудас',
          description: 'Товчгүй бол энэ хоёрыг хоосон үлдээнэ',
          pickPage: true,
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
