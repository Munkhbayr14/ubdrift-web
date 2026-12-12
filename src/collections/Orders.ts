import type { CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'

import { isAdmin, isAdminField, nobody, nobodyField } from '@/access'
import { integerField } from '@/fields/integer'
import { UB_DISTRICTS } from '@/lib/districts'
import { isValidPhone } from '@/lib/phone'

export const ORDER_STATUSES = [
  { label: 'Төлбөр хүлээгдэж буй', value: 'pending_payment' },
  { label: 'Төлөгдсөн', value: 'paid' },
  { label: 'Бэлтгэж буй', value: 'preparing' },
  { label: 'Илгээсэн', value: 'shipped' },
  { label: 'Хүргэгдсэн', value: 'delivered' },
  { label: 'Цуцалсан', value: 'cancelled' },
] as const

/**
 * Захиалга үүсгэсний дараа admin засах боломжгүй талбар.
 * Field access-аар update хориглож, admin-д readOnly харуулна.
 * Local API (overrideAccess) нь server code-д бичих боломжийг үлдээнэ.
 */
function locked<T extends Field>(field: T): T {
  return {
    ...field,
    access: { ...('access' in field ? field.access : {}), update: nobodyField },
    admin: { ...field.admin, readOnly: true },
  } as T
}

/** YYMMDD-NNNNN (огноо Asia/Ulaanbaatar). Давхцвал unique index алдаа өгнө. */
function generateOrderNumber(now: Date): string {
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ulaanbaatar',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replaceAll('-', '')
  const random = crypto.getRandomValues(new Uint32Array(1))[0] % 100000
  return `${date}-${String(random).padStart(5, '0')}`
}

const assignOrderNumber: CollectionBeforeValidateHook = ({ data, operation }) => {
  if (operation === 'create' && data && !data.orderNumber) {
    data.orderNumber = generateOrderNumber(new Date())
  }
  return data
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Захиалга', plural: 'Захиалгууд' },
  admin: {
    group: 'Захиалга',
    useAsTitle: 'orderNumber',
    defaultColumns: [
      'orderNumber',
      'customer.name',
      'customer.phone',
      'total',
      'status',
      'createdAt',
    ],
    listSearchableFields: ['orderNumber', 'customer.phone', 'customer.name'],
  },
  defaultSort: '-createdAt',
  access: {
    // Захиалгыг зөвхөн server code local API-аар (overrideAccess) үүсгэнэ.
    create: nobody,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [assignOrderNumber],
  },
  fields: [
    locked({
      name: 'orderNumber',
      label: 'Захиалгын дугаар',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    }),
    {
      name: 'status',
      label: 'Төлөв',
      type: 'select',
      required: true,
      defaultValue: 'pending_payment',
      index: true,
      options: [...ORDER_STATUSES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'adminNote',
      label: 'Дотоод тэмдэглэл',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Зөвхөн admin харна' },
    },
    locked({
      name: 'items',
      label: 'Бараанууд',
      labels: { singular: 'Бараа', plural: 'Бараанууд' },
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Захиалга үүсэх үеийн хуулбар (snapshot)' },
      fields: [
        { name: 'productId', label: 'Машины ID', type: 'number', required: true },
        { name: 'title', label: 'Нэр', type: 'text', required: true },
        { name: 'scale', label: 'Масштаб', type: 'text' },
        integerField({ name: 'unitPrice', label: 'Нэгж үнэ (₮)', required: true }),
        integerField({
          name: 'discountedUnitPrice',
          label: 'Хямдарсан нэгж үнэ (₮)',
          required: true,
        }),
        integerField({ name: 'qty', label: 'Тоо', required: true, min: 1 }),
        { name: 'image', label: 'Зургийн URL', type: 'text' },
      ],
    }),
    locked(integerField({ name: 'subtotal', label: 'Дүн (₮)', required: true })),
    locked(
      integerField({
        name: 'discountTotal',
        label: 'Хямдрал (₮)',
        required: true,
        defaultValue: 0,
      }),
    ),
    locked(
      integerField({ name: 'deliveryFee', label: 'Хүргэлт (₮)', required: true, defaultValue: 0 }),
    ),
    locked(integerField({ name: 'total', label: 'Нийт (₮)', required: true })),
    locked({
      name: 'customer',
      label: 'Захиалагч',
      type: 'group',
      fields: [
        { name: 'name', label: 'Нэр', type: 'text', required: true },
        {
          name: 'phone',
          label: 'Утас',
          type: 'text',
          required: true,
          validate: (value: string | null | undefined) =>
            value && isValidPhone(value) ? true : '8 оронтой утасны дугаар оруулна уу',
        },
        {
          name: 'district',
          label: 'Дүүрэг',
          type: 'select',
          options: [...UB_DISTRICTS],
        },
        { name: 'address', label: 'Хаяг', type: 'textarea' },
        { name: 'note', label: 'Захиалагчийн тэмдэглэл', type: 'textarea' },
      ],
    }),
    locked({
      name: 'deliveryMethod',
      label: 'Хүргэлтийн төрөл',
      type: 'select',
      required: true,
      options: [
        { label: 'Улаанбаатар хүргэлт', value: 'ub_delivery' },
        { label: 'Орон нутаг', value: 'countryside' },
        { label: 'Очиж авах', value: 'pickup' },
      ],
    }),
    locked({
      name: 'qpayInvoiceId',
      label: 'QPay invoice ID',
      type: 'text',
      index: true,
      admin: { position: 'sidebar' },
    }),
    locked({
      name: 'paidAt',
      label: 'Төлсөн огноо',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'yyyy.MM.dd HH:mm' },
      },
    }),
    locked({
      name: 'paymentRaw',
      label: 'QPay хариу (raw)',
      type: 'json',
      access: { read: isAdminField },
    }),
  ],
}
