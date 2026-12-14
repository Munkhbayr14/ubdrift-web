import type { NumberField } from 'payload'
import { number } from 'payload/shared'

type IntegerFieldOptions = Omit<NumberField, 'type' | 'hasMany' | 'validate' | 'min'> & {
  min?: number
  /** Үндсэн шалгалтын дараа ажиллах нэмэлт шалгалт (жишээ нь бусад талбараас хамаарсан). */
  check?: (value: number, siblingData: Record<string, unknown>) => string | true
}

/**
 * Бүхэл тоон талбар (мөнгө ₮, үлдэгдэл, дараалал гэх мэт).
 * Мөнгийг MNT-ээр бүхэл тоогоор хадгална. `min`-ийн default нь 0.
 */
export function integerField({ min = 0, check, ...field }: IntegerFieldOptions): NumberField {
  return {
    ...field,
    type: 'number',
    min,
    validate: (value, args) => {
      const result = number(value, args)
      if (result !== true) return result
      if (value === null || value === undefined) return true
      if (!Number.isInteger(value)) return 'Бүхэл тоо оруулна уу'
      return check
        ? check(value as number, (args.siblingData ?? {}) as Record<string, unknown>)
        : true
    },
  } as NumberField
}

/** Admin-аас бичдэг мөнгөн дүн (₮): бичих явцад өөрөө таслалтай болно, "1,250,000". */
export function moneyField(field: IntegerFieldOptions): NumberField {
  return integerField({
    ...field,
    admin: {
      ...field.admin,
      components: {
        ...field.admin?.components,
        Field: '@/components/admin/MoneyField#MoneyField',
      },
    },
  })
}
