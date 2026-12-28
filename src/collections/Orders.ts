import type { CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'

import { isAdmin, isAdminField, nobody, nobodyField } from '@/access'
import { integerField } from '@/fields/integer'
import { applyStatusChange, guardOrderDelete, guardStatusChange } from '@/hooks/orderStatusChange'
import { UB_DISTRICTS } from '@/lib/districts'
import { generateOrderNumber } from '@/lib/orders/number'
import { ORDER_STATUSES } from '@/lib/orders/status'
import { isValidPhone } from '@/lib/phone'
import { DELIVERY_METHODS } from '@/lib/pricing'
import type { Order } from '@/payload-types'

/**
 * Захиалга үүсгэсний дараа admin засах боломжгүй талбар.
 * Field access-аар update хориглоно. Admin-д талбараар биш OrderSummaryField-ээр уншигдахаар харуулна.
 * Local API (overrideAccess) нь server code-д бичих боломжийг үлдээнэ.
 */
function locked<T extends Field>(field: T): T {
  return {
    ...field,
    access: { ...('access' in field ? field.access : {}), update: nobodyField },
    admin: { readOnly: true, hidden: true, ...field.admin },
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
    description:
      'Төлөгдсөн захиалгыг бэлтгээд хүргэлтэд гаргана. Дугаар, утас, нэрээр нь хайж болно.',
    defaultColumns: ['orderNumber', 'status', 'customerInfo', 'itemsInfo', 'total', 'createdAt'],
    hideAPIURL: true,
    listSearchableFields: ['orderNumber', 'customer.phone', 'customer.name', 'customer.email'],
    components: {
      beforeListTable: ['@/components/admin/OrderFilters#OrderFilters'],
      edit: { beforeDocumentControls: ['@/components/admin/PrintSlipLink#PrintSlipLink'] },
    },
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
    beforeChange: [guardStatusChange],
    afterChange: [applyStatusChange],
    beforeDelete: [guardOrderDelete],
  },
  fields: [
    {
      name: 'customerInfo',
      label: 'Захиалагч',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/OrderSummaryField#OrderSummaryField',
          Cell: '@/components/admin/Cells#CustomerCell',
        },
      },
    },
    {
      name: 'itemsInfo',
      label: 'Бараа',
      type: 'ui',
      admin: { components: { Cell: '@/components/admin/Cells#OrderItemsCell' } },
    },
    {
      name: 'nextStep',
      type: 'ui',
      admin: {
        position: 'sidebar',
        disableListColumn: true,
        components: { Field: '@/components/admin/OrderActionsField#OrderActionsField' },
      },
    },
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
      admin: {
        // Төлвийг OrderActionsField-ийн товчоор солино
        hidden: true,
        components: { Cell: '@/components/admin/OrderStatusCell#OrderStatusCell' },
      },
    },
    {
      name: 'restock',
      label: 'Барааг үлдэгдэлд буцааж нэмэх үү?',
      type: 'radio',
      options: [
        { label: 'Тийм, дахин зарна', value: 'yes' },
        { label: 'Үгүй, үлдэгдэл хэвээр', value: 'no' },
      ],
      // Цуцлах үед нэг л удаа асууна (hooks/orderStatusChange.ts)
      access: { update: ({ req, doc }) => Boolean(req.user) && doc?.status !== 'cancelled' },
      validate: (value: unknown, { data }: { data: Partial<Order> }) =>
        data.status === 'cancelled' && data.paidAt && value !== 'yes' && value !== 'no'
          ? 'Төлөгдсөн захиалгыг цуцалж байна. Барааг үлдэгдэлд буцаах эсэхээ сонгоно уу.'
          : true,
      admin: { hidden: true },
    },
    {
      name: 'adminNote',
      label: 'Өөртөө тэмдэглэл',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Захиалагчид харагдахгүй' },
    },
    locked({
      name: 'items',
      label: 'Бараанууд',
      labels: { singular: 'Бараа', plural: 'Бараанууд' },
      type: 'array',
      required: true,
      minRows: 1,
      // Захиалга үүсэх үеийн хуулбар: дараа нь барааны үнэ, нэр өөрчлөгдсөн ч энэ хэвээр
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
    locked(
      integerField({
        name: 'total',
        label: 'Нийт (₮)',
        required: true,
        admin: { components: { Cell: '@/components/admin/MoneyCell#MoneyCell' } },
      }),
    ),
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
          // Checkout дээр заавал (lib/checkout/schema.ts). Энд required биш: имэйл авдаггүй байсан
          // үеийн захиалгуудын төлвийг admin солих боломжтой үлдэнэ.
          name: 'email',
          label: 'Имэйл',
          type: 'email',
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
      name: 'qpayInvoice',
      label: 'QPay нэхэмжлэх',
      type: 'json',
      access: { read: isAdminField },
      // Төлбөрийн хуудсанд: QR, банкны deeplink, хугацаа (lib/orders/invoice.ts)
    }),
    locked({
      name: 'paidAt',
      label: 'Төлсөн огноо',
      type: 'date',
    }),
    {
      label: 'QPay мэдээлэл (маргаан гарвал QPay-д өгнө)',
      type: 'collapsible',
      admin: { initCollapsed: true },
      fields: [
        locked({
          name: 'qpayInvoiceId',
          label: 'Нэхэмжлэхийн дугаар',
          type: 'text',
          index: true,
          admin: { hidden: false },
        }),
        locked({
          name: 'paymentRaw',
          label: 'QPay-ийн хариу',
          type: 'json',
          access: { read: isAdminField },
          admin: { hidden: false },
        }),
      ],
    },
  ],
}
