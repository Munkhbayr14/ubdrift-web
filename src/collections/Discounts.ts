import type { Access, CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import { activeNowWhere, activeWindowFields } from '@/fields/activeWindow'
import { integerField } from '@/fields/integer'
import { revalidateCollectionHooks } from '@/hooks/revalidateStorefront'

/** Нийтэд зөвхөн одоо идэвхтэй хямдрал. */
const readActiveOrAdmin: Access = ({ req }) => (req.user ? true : activeNowWhere())

type DiscountSiblingData = {
  type?: 'percent' | 'fixed'
  appliesTo?: 'all' | 'categories' | 'products'
}

const requiredWhen =
  (appliesTo: DiscountSiblingData['appliesTo'], message: string) =>
  (value: unknown, { siblingData }: { siblingData: DiscountSiblingData }) => {
    if (siblingData?.appliesTo !== appliesTo) return true
    return Array.isArray(value) && value.length > 0 ? true : message
  }

export const Discounts: CollectionConfig = {
  slug: 'discounts',
  labels: { singular: 'Хямдрал', plural: 'Хямдралууд' },
  admin: {
    group: 'Дэлгүүр',
    useAsTitle: 'name',
    description:
      'Хямдарсан үнэ сайтад өөрөө тооцогдоно, машины үнийг засах хэрэггүй. Нэг машинд хэд хэдэн хямдрал таарвал хамгийн ашигтай нь үйлчилнэ.',
    defaultColumns: ['name', 'value', 'appliesTo', 'isActive', 'endsAt'],
    hideAPIURL: true,
  },
  access: {
    read: readActiveOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateCollectionHooks,
  fields: [
    {
      name: 'name',
      label: 'Хямдралын нэр',
      type: 'text',
      required: true,
      admin: { description: 'Зөвхөн танд харагдана. Жишээ: Шинэ жилийн хямдрал' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          label: 'Яаж хямдруулах вэ',
          type: 'select',
          required: true,
          defaultValue: 'percent',
          options: [
            { label: 'Хувиар (%)', value: 'percent' },
            { label: 'Төгрөгөөр (₮)', value: 'fixed' },
          ],
        },
        integerField({
          name: 'value',
          label: 'Хэдээр',
          required: true,
          min: 1,
          admin: {
            description: '20% бол 20 гэж, 50,000₮ бол 50000 гэж бичнэ',
            components: { Cell: '@/components/admin/Cells#DiscountValueCell' },
          },
          check: (value, siblingData) =>
            siblingData.type === 'percent' && value > 100 ? 'Хувь 100-аас их байж болохгүй' : true,
        }),
      ],
    },
    {
      name: 'appliesTo',
      label: 'Аль машинд үйлчлэх вэ',
      type: 'select',
      required: true,
      defaultValue: 'all',
      options: [
        { label: 'Бүх машин', value: 'all' },
        { label: 'Сонгосон ангилал', value: 'categories' },
        { label: 'Сонгосон машин', value: 'products' },
      ],
    },
    {
      name: 'categories',
      label: 'Ангиллууд',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        condition: (_, siblingData) =>
          (siblingData as DiscountSiblingData)?.appliesTo === 'categories',
      },
      validate: requiredWhen('categories', 'Дор хаяж нэг ангилал сонгоно уу'),
    },
    {
      name: 'products',
      label: 'Машинууд',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      admin: {
        condition: (_, siblingData) =>
          (siblingData as DiscountSiblingData)?.appliesTo === 'products',
      },
      validate: requiredWhen('products', 'Дор хаяж нэг машин сонгоно уу'),
    },
    {
      name: 'showBadge',
      label: 'Зураг дээр "-20%" тэмдэг харуулах',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    ...activeWindowFields,
  ],
}
