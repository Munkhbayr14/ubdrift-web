import type { CollectionConfig } from 'payload'

/** Admin хэрэглэгчид. Default access: зөвхөн нэвтэрсэн хэрэглэгч бүх үйлдэл хийнэ. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin хэрэглэгч', plural: 'Admin хэрэглэгчид' },
  admin: {
    group: 'Систем',
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'updatedAt'],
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
