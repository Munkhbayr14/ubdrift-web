import type { CollectionConfig } from 'payload'

/** Admin хэрэглэгчид. Default access: зөвхөн нэвтэрсэн хэрэглэгч бүх үйлдэл хийнэ. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin хэрэглэгч', plural: 'Admin эрхтэй хүмүүс' },
  admin: {
    group: 'Систем',
    useAsTitle: 'email',
    description: 'Энд бүртгэлтэй хүн бүр дэлгүүрийг бүрэн удирдана. Зөвхөн итгэдэг хүнээ нэмнэ.',
    defaultColumns: ['email', 'name'],
    hideAPIURL: true,
  },
  auth: true,
  fields: [
    {
      name: 'name',
      label: 'Нэр',
      type: 'text',
    },
  ],
}
