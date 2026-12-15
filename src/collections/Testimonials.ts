import type { Access, CollectionConfig, FieldAccess } from 'payload'

import { isAdmin, nobody, nobodyField } from '@/access'
import { integerField } from '@/fields/integer'
import { revalidateStorefront } from '@/lib/revalidate'
import { REVIEW_STATUSES } from '@/lib/reviews/status'
import type { Testimonial } from '@/payload-types'

/** Нийтэд зөвхөн admin-ий сайтад гаргасан сэтгэгдэл. */
const readPublishedOrAdmin: Access = ({ req }) =>
  req.user ? true : { status: { equals: 'published' } }

/** Хэрэглэгчийн бичсэн үг, өгсөн одыг admin засахгүй: гаргах, нуух, устгах л боломжтой. */
const writtenByCustomer: { update: FieldAccess } = { update: nobodyField }

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Сэтгэгдэл', plural: 'Сэтгэгдлүүд' },
  admin: {
    group: 'Нүүр хуудас',
    description: 'Хэрэглэгчид барааны хуудаснаас бичнэ. "Сайтад гаргах" дартал сайтад харагдахгүй.',
    preview: () => '/#testimonials',
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'actions', 'rating', 'text', 'product', 'createdAt'],
    hideAPIURL: true,
  },
  defaultSort: '-createdAt',
  access: {
    // Зөвхөн барааны хуудасны форм (cars/[slug]/actions.ts) local API-аар үүсгэнэ.
    create: nobody,
    read: readPublishedOrAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    // Сайтад харагдах юм өөрчлөгдсөн үед л кэш шинэчилнэ: шинэ сэтгэгдэл ирэх бүрт биш
    afterChange: [
      ({ doc, previousDoc }: { doc: Testimonial; previousDoc?: Partial<Testimonial> }) => {
        if (doc.status === 'published' || previousDoc?.status === 'published') {
          revalidateStorefront()
        }
        return doc
      },
    ],
    afterDelete: [
      ({ doc }: { doc: Testimonial }) => {
        if (doc.status === 'published') revalidateStorefront()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'actions',
      label: 'Үйлдэл',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          // Нээсэн сэтгэгдлийн хажуугийн товчнууд
          Field: '@/components/admin/ReviewActionsField#ReviewActionsField',
          // Жагсаалтын мөр бүрийн товчнууд
          Cell: '@/components/admin/ReviewRowActions#ReviewRowActions',
        },
      },
    },
    {
      name: 'status',
      label: 'Төлөв',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [...REVIEW_STATUSES],
      admin: {
        // Төлвийг ReviewActionsField-ийн товчоор солино
        hidden: true,
        components: { Cell: '@/components/admin/Cells#ReviewStatusCell' },
      },
    },
    {
      name: 'name',
      label: 'Нэр',
      type: 'text',
      required: true,
      access: writtenByCustomer,
    },
    integerField({
      name: 'rating',
      label: 'Хэдэн од (1–5)',
      required: true,
      min: 1,
      max: 5,
      defaultValue: 5,
      access: writtenByCustomer,
    }),
    {
      name: 'text',
      label: 'Сэтгэгдэл',
      type: 'textarea',
      required: true,
      access: writtenByCustomer,
    },
    {
      name: 'product',
      label: 'Аль бараанд',
      type: 'relationship',
      relationTo: 'products',
      access: writtenByCustomer,
    },
    {
      name: 'avatar',
      label: 'Хүний зураг',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      // Өмнө нь admin-ий нэмсэн сэтгэгдэлд л зураг бий
      admin: { condition: (data) => Boolean(data.avatar) },
    },
    {
      name: 'showOnHome',
      label: 'Нүүр хуудсанд бас харуулах',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Чагтгүй бол зөвхөн барааны хуудсанд гарна',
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
