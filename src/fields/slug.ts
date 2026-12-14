import type { TextField } from 'payload'

import { uniqueText } from '@/fields/unique'
import { SLUG_PATTERN, slugify } from '@/lib/slugify'

const slugIsUnique = uniqueText('slug', 'Энэ хаяг аль хэдийн ашиглагдсан байна')

/** URL-д ашиглах slug. Хоосон үлдээвэл `sourceField`-ээс автоматаар үүснэ. */
export function slugField(sourceField: string): TextField {
  return {
    name: 'slug',
    label: 'Хуудасны хаяг',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      className: 'auto-filled',
      description:
        'Хоосон үлдээвэл нэрээс автоматаар үүснэ. Хуваалцсан холбоос эвдрэх тул дараа нь бүү соль.',
    },
    hooks: {
      beforeValidate: [
        ({ value, siblingData }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          const source = siblingData?.[sourceField]
          return typeof source === 'string' ? slugify(source) : value
        },
      ],
    },
    validate: (value, options) => {
      if (!value) return 'Хуудасны хаяг шаардлагатай'
      if (!SLUG_PATTERN.test(value)) return 'Зөвхөн латин жижиг үсэг, тоо, зураас (-) байна'
      return slugIsUnique(value, options)
    },
  }
}
