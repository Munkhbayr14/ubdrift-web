import type { GlobalConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { integerField } from '@/fields/integer'
import { linkField } from '@/fields/link'
import { revalidateGlobalHooks } from '@/hooks/revalidateStorefront'
import { UB_DISTRICTS } from '@/lib/districts'
import { isValidPhone } from '@/lib/phone'

type DeliverySiblingData = { mode?: 'flat' | 'per_district' }

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Тохиргоо',
  admin: { group: 'Систем' },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: revalidateGlobalHooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Ерөнхий',
          fields: [
            { name: 'shopName', label: 'Дэлгүүрийн нэр', type: 'text', required: true },
            {
              name: 'logo',
              label: 'Лого',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'image' } },
            },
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
              label: 'Сошиал холбоосууд',
              labels: { singular: 'Холбоос', plural: 'Холбоосууд' },
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      label: 'Платформ',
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
                      label: 'URL',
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
          label: 'Мэдэгдлийн мөр',
          fields: [
            {
              name: 'announcementBar',
              label: 'Мэдэгдлийн мөр',
              type: 'group',
              fields: [
                { name: 'isActive', label: 'Идэвхтэй', type: 'checkbox', defaultValue: false },
                { name: 'text', label: 'Текст', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Хүргэлт',
          fields: [
            {
              name: 'delivery',
              label: 'Хүргэлтийн төлбөр',
              type: 'group',
              fields: [
                {
                  name: 'mode',
                  label: 'Улаанбаатар доторх тооцоо',
                  type: 'select',
                  required: true,
                  defaultValue: 'flat',
                  options: [
                    { label: 'Нэг дүн', value: 'flat' },
                    { label: 'Дүүрэг бүрээр', value: 'per_district' },
                  ],
                },
                integerField({
                  name: 'flatFee',
                  label: 'УБ хүргэлтийн төлбөр (₮)',
                  defaultValue: 0,
                  admin: {
                    condition: (_, siblingData) =>
                      (siblingData as DeliverySiblingData)?.mode !== 'per_district',
                  },
                }),
                {
                  name: 'districtFees',
                  label: 'Дүүргийн төлбөр',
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
                        integerField({ name: 'fee', label: 'Төлбөр (₮)', required: true }),
                      ],
                    },
                  ],
                },
                integerField({
                  name: 'countrysideFee',
                  label: 'Орон нутгийн хүргэлт (₮)',
                  defaultValue: 0,
                }),
                integerField({
                  name: 'freeShippingThreshold',
                  label: 'Үнэгүй хүргэлтийн босго (₮)',
                  admin: {
                    description:
                      'Сагсны дүн үүнээс их буюу тэнцүү бол хүргэлт үнэгүй. Хоосон бол хэрэглэхгүй.',
                  },
                }),
              ],
            },
          ],
        },
      ],
    },
  ],
}
