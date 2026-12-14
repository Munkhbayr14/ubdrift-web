import type { GlobalConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { linkField } from '@/fields/link'
import { revalidateGlobalHooks } from '@/hooks/revalidateStorefront'
import {
  ADVANTAGE_ICONS,
  DEFAULT_ADVANTAGES,
  DEFAULT_HOME_SECTIONS,
  HOME_SECTION_TYPES,
} from '@/lib/home-sections'

/** Нүүр хуудасны бүтэц. Баннер, сэтгэгдэл, бараа нь өөрсдийн цуглуулгад байна. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Нүүр хуудасны хэсгүүд',
  admin: {
    group: 'Нүүр хуудас',
    description:
      'Баннер үргэлж хамгийн дээр байна. Доорх хэсгүүдийг чирж дарааллыг нь солино, унтрааж нууна. Агуулгагүй хэсэг сайтад өөрөө нуугдана.',
    preview: () => '/',
    hideAPIURL: true,
  },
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
          label: 'Хэсгүүд ба дараалал',
          fields: [
            {
              name: 'sections',
              label: 'Хэсгүүд',
              labels: { singular: 'Хэсэг', plural: 'Хэсгүүд' },
              type: 'array',
              defaultValue: DEFAULT_HOME_SECTIONS,
              maxRows: HOME_SECTION_TYPES.length,
              admin: {
                initCollapsed: true,
                description:
                  'Онцлох, шинэ машиныг "Машинууд" дотор, хямдралыг "Хямдралууд" дотор тэмдэглэнэ.',
                components: {
                  RowLabel: '@/components/admin/HomeSectionRowLabel#HomeSectionRowLabel',
                },
              },
              validate: (rows: unknown) => {
                const types = (Array.isArray(rows) ? rows : []).map(
                  (row: { type?: string }) => row?.type,
                )
                return new Set(types).size === types.length
                  ? true
                  : 'Нэг хэсгийг хоёр удаа нэмж болохгүй'
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'type',
                      label: 'Хэсэг',
                      type: 'select',
                      required: true,
                      options: [...HOME_SECTION_TYPES],
                    },
                    { name: 'title', label: 'Гарчиг', type: 'text', required: true },
                  ],
                },
                { name: 'subtitle', label: 'Дэд гарчиг', type: 'text' },
                { name: 'isActive', label: 'Харуулах', type: 'checkbox', defaultValue: true },
              ],
            },
          ],
        },
        {
          label: 'Давуу талууд',
          fields: [
            {
              name: 'advantages',
              label: 'Яагаад бидээс авах вэ',
              labels: { singular: 'Давуу тал', plural: 'Давуу талууд' },
              type: 'array',
              defaultValue: DEFAULT_ADVANTAGES,
              maxRows: 6,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'icon',
                      label: 'Дүрс',
                      type: 'select',
                      required: true,
                      options: [...ADVANTAGE_ICONS],
                    },
                    { name: 'title', label: 'Гарчиг', type: 'text', required: true },
                  ],
                },
                {
                  name: 'text',
                  label: 'Тайлбар',
                  type: 'textarea',
                  required: true,
                  maxLength: 200,
                },
              ],
            },
          ],
        },
        {
          label: 'Доод уриалга',
          fields: [
            {
              name: 'cta',
              label: 'Товч',
              type: 'group',
              admin: { description: 'Гарчгийг "Хэсгүүд" дотроос өөрчилнө' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      label: 'Товч дээрх бичиг',
                      type: 'text',
                      defaultValue: 'Бүх машиныг үзэх',
                    },
                    linkField({
                      name: 'link',
                      label: 'Товч дарахад очих хуудас',
                      defaultValue: '/cars',
                      description: 'Жишээ: /cars эсвэл https://...',
                    }),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
