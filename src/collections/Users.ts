import { ValidationError, type CollectionBeforeValidateHook, type CollectionConfig } from 'payload'

const MIN_PASSWORD_LENGTH = 10

/** Payload өөрөө 3 тэмдэгттэй нууц үг зөвшөөрдөг. Одоо байгаа нууц үгэнд нөлөөлөхгүй. */
const requireLongPassword: CollectionBeforeValidateHook = ({ data, req }) => {
  if (typeof data?.password === 'string' && data.password.length < MIN_PASSWORD_LENGTH) {
    throw new ValidationError(
      {
        collection: 'users',
        errors: [
          {
            path: 'password',
            message: `Нууц үг ${MIN_PASSWORD_LENGTH}-аас доошгүй тэмдэгттэй байна`,
          },
        ],
      },
      req.t,
    )
  }
  return data
}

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
  auth: {
    // Нэвтрэлтийн token зөвхөн HttpOnly cookie-д: JavaScript уншихгүй, https-ээр л явна
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
    removeTokenFromResponses: true,
  },
  hooks: { beforeValidate: [requireLongPassword] },
  fields: [
    {
      name: 'name',
      label: 'Нэр',
      type: 'text',
    },
  ],
}
