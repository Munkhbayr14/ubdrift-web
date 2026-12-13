import type { TextField } from 'payload'

/** Сайт доторх (/cars) эсвэл гадаад (https://…) холбоос */
export function isSafeLink(value: string): boolean {
  return /^\/(?!\/)/.test(value) || /^https?:\/\/\S+$/i.test(value)
}

export function linkField(
  field: Pick<TextField, 'name'> & {
    label: string
    required?: boolean
    description?: string
    defaultValue?: string
  },
): TextField {
  const { description, ...rest } = field
  return {
    ...rest,
    type: 'text',
    admin: { description },
    validate: (value: unknown) => {
      const link = typeof value === 'string' ? value.trim() : ''
      if (!link) return field.required ? 'Холбоос оруулна уу' : true
      return isSafeLink(link) ? true : 'Холбоос "/" эсвэл "https://"-ээр эхлэх ёстой'
    },
  } as TextField
}
