import type { TextField } from 'payload'

import { uniqueText } from '@/fields/unique'
import { SLUG_PATTERN, slugify } from '@/lib/slugify'

const slugIsUnique = uniqueText('slug', 'Энэ slug аль хэдийн ашиглагдсан байна')

/** URL-д ашиглах slug. Хоосон үлдээвэл `sourceField`-ээс автоматаар үүснэ. */
export function slugField(sourceField: string): TextField {
  return {
    name: 'slug',
    label: 'Slug (URL)',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Хоосон үлдээвэл нэрээс автоматаар үүснэ. Жишээ: toyota-ae86',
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
      if (!value) return 'Slug шаардлагатай'
      if (!SLUG_PATTERN.test(value)) return 'Зөвхөн латин жижиг үсэг, тоо, зураас (-) байна'
      return slugIsUnique(value, options)
    },
  }
}
