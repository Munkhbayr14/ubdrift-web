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
    /** Сайтын хуудас, ангилал, машинаас сонгуулна (LinkPickerField). Гадаад холбоост хэрэггүй. */
    pickPage?: boolean
  },
): TextField {
  const { description, pickPage, ...rest } = field
  return {
    ...rest,
    type: 'text',
    admin: {
      description,
      ...(pickPage
        ? { components: { Field: '@/components/admin/LinkPickerField#LinkPickerField' } }
        : {}),
    },
    validate: (value: unknown) => {
      const link = typeof value === 'string' ? value.trim() : ''
      if (!link) return field.required ? 'Холбоос оруулна уу' : true
      return isSafeLink(link) ? true : 'Хаяг https://-ээр эхэлнэ'
    },
  } as TextField
}
