import type { GlobalConfig } from 'payload'

import { anyone, isAdmin, isAdminField } from '@/access'
import { moneyField } from '@/fields/integer'
import { linkField } from '@/fields/link'
import { revalidateGlobalHooks } from '@/hooks/revalidateStorefront'
import { UB_DISTRICTS } from '@/lib/districts'
import { isValidPhone } from '@/lib/phone'
import { DEFAULT_SHOP_NAME, DEFAULT_TAGLINE } from '@/lib/shop-name'

type DeliverySiblingData = { mode?: 'flat' | 'per_district' }

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Тохиргоо',
  admin: {
    group: 'Систем',
    description: 'Лого, дэлгүүрийн нэр, холбоо барих мэдээлэл, хүргэлтийн үнэ.',
    hideAPIURL: true,
  },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: revalidateGlobalHooks,
  // Табгүй: бүх тохиргоо нэг хуудсанд харагдана. Admin-ий нүүрнээс хэсэг рүү нь шууд үсэрдэг
  // (lib/admin-links.ts → #field-…).
  fields: [
    // Эхэнд: дэлгэцэд багтахгүй талбарыг Payload зурдаггүй
    {
      name: 'scrollToHash',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/ScrollToHashField#ScrollToHashField' } },
    },
    {
      label: 'Нэр ба лого',
      type: 'collapsible',
      fields: [
        {
          name: 'shopName',
          label: 'Дэлгүүрийн нэр',
          type: 'text',
          required: true,
          hooks: {
            // Хоосон нэр бусад тохиргоог (мэдэгдлийн мөр, хүргэлт) хадгалахад саад болохгүй
            beforeValidate: [
              ({ value }) => (typeof value === 'string' && value.trim()) || DEFAULT_SHOP_NAME,
            ],
          },
          admin: {
            className: 'auto-filled',
            description: `Хоосон бол "${DEFAULT_SHOP_NAME}" гэж бөглөгдөнө.`,
          },
        },
        {
          name: 'logo',
          label: 'Лого',
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image' } },
          admin: {
            description:
              'Сайтын дээд, доод хэсэгт гарна. Арын дэвсгэргүй (transparent) PNG эсвэл SVG тохиромжтой. Хоосон бол дэлгүүрийн нэр гарна.',
          },
        },
        {
          name: 'tagline',
          label: 'Дэлгүүрийн тухай нэг өгүүлбэр',
          type: 'text',
          maxLength: 160,
          admin: {
            placeholder: DEFAULT_TAGLINE,
            description: 'Сайтын доод хэсэг, Google хайлт, Facebook-т хуваалцахад гарна.',
          },
        },
      ],
    },
    {
      label: 'Холбоо барих',
      type: 'collapsible',
      fields: [
        {
          name: 'phone',
          label: 'Утас',
          type: 'text',
          validate: (value: string | null | undefined) =>
            !value || isValidPhone(value) ? true : '8 оронтой утасны дугаар оруулна уу',
        },
        { name: 'address', label: 'Хаяг', type: 'textarea' },
        {
          name: 'socialLinks',
          label: 'Facebook, Instagram хуудас',
          labels: { singular: 'Холбоос', plural: 'Холбоосууд' },
          type: 'array',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'platform',
                  label: 'Аль нь',
                  type: 'select',
                  required: true,
                  options: [
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'TikTok', value: 'tiktok' },
                    { label: 'YouTube', value: 'youtube' },
                  ],
                },
                linkField({
                  name: 'url',
                  label: 'Хуудасны холбоос',
                  required: true,
                  description: 'Жишээ: https://facebook.com/ubdrift',
                }),
              ],
            },
          ],
        },
      ],
    },
    {
      label: 'Хүргэлтийн үнэ',
      type: 'collapsible',
      fields: [
        {
          name: 'delivery',
          label: false,
          type: 'group',
          admin: { hideGutter: true },
          fields: [
            {
              name: 'mode',
              label: 'Улаанбаатар доторх хүргэлт',
              type: 'select',
              required: true,
              defaultValue: 'flat',
              options: [
                { label: 'Бүх дүүрэгт ижил үнэ', value: 'flat' },
                { label: 'Дүүрэг бүрд өөр үнэ', value: 'per_district' },
              ],
            },
            moneyField({
              name: 'flatFee',
              label: 'Улаанбаатарын хүргэлтийн үнэ (₮)',
              defaultValue: 0,
              admin: {
                condition: (_, siblingData) =>
                  (siblingData as DeliverySiblingData)?.mode !== 'per_district',
              },
            }),
            {
              name: 'districtFees',
              label: 'Дүүргийн үнэ',
              labels: { singular: 'Дүүрэг', plural: 'Дүүргүүд' },
              type: 'array',
              admin: {
                condition: (_, siblingData) =>
                  (siblingData as DeliverySiblingData)?.mode === 'per_district',
                description: 'Жагсаалтад байхгүй дүүрэгт хүргэлт хийхгүй гэж үзнэ',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'district',
                      label: 'Дүүрэг',
                      type: 'select',
                      required: true,
                      options: [...UB_DISTRICTS],
                    },
                    moneyField({ name: 'fee', label: 'Үнэ (₮)', required: true }),
                  ],
                },
              ],
            },
            moneyField({
              name: 'countrysideFee',
              label: 'Орон нутгийн хүргэлт (₮)',
              defaultValue: 0,
            }),
            moneyField({
              name: 'freeShippingThreshold',
              label: 'Хэдээс дээш бол хүргэлт үнэгүй вэ (₮)',
              admin: {
                description: 'Жишээ: 500,000. Хоосон бол хүргэлт үргэлж төлбөртэй.',
              },
            }),
          ],
        },
      ],
    },
    {
      label: 'Сайтын дээд талын мэдэгдэл',
      type: 'collapsible',
      fields: [
        {
          name: 'announcementBar',
          label: false,
          type: 'group',
          admin: { hideGutter: true },
          fields: [
            {
              name: 'isActive',
              label: 'Сайтад харуулах',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'text',
              label: 'Текст',
              type: 'text',
              admin: {
                description: 'Сайтын хамгийн дээд талын нарийн мөр. Жишээ: Шинэ жилд 20% хямдрал',
              },
            },
          ],
        },
      ],
    },
    {
      label: 'Захиалгын мэдэгдэл',
      type: 'collapsible',
      fields: [
        {
          name: 'orderEmail',
          label: 'Захиалгын мэдэгдэл авах имэйл',
          type: 'email',
          // Тохиргоог нийтэд уншуулдаг ч энэ хаягийг зөвхөн admin харна
          access: { read: isAdminField },
          admin: {
            description:
              'Захиалга төлөгдөх бүрт энэ хаяг руу имэйл очно. Хоосон бол бүх admin хэрэглэгч рүү илгээнэ.',
          },
        },
      ],
    },
  ],
}
