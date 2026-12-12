import type { CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'

import { isAdmin, isAdminField, nobody, nobodyField } from '@/access'
import { integerField } from '@/fields/integer'
import { UB_DISTRICTS } from '@/lib/districts'
import { generateOrderNumber } from '@/lib/orders/number'
import { isValidPhone } from '@/lib/phone'
import { DELIVERY_METHODS } from '@/lib/pricing'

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
      options: [...DELIVERY_METHODS],
    }),
    locked({
      name: 'qpayInvoiceId',
      label: 'QPay invoice ID',
      type: 'text',
      index: true,
      admin: { position: 'sidebar' },
    }),
    locked({
      name: 'qpayInvoice',
      label: 'QPay нэхэмжлэх',
      type: 'json',
      access: { read: isAdminField },
      admin: {
        hidden: true,
        description: 'Төлбөрийн хуудсанд: QR, банкны deeplink, хугацаа (lib/orders/invoice.ts)',
      },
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
