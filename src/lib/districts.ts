/** Улаанбаатар хотын 9 дүүрэг. `value` нь DB-д хадгалагдах тогтмол түлхүүр. */
export const UB_DISTRICTS = [
  { label: 'Багануур', value: 'baganuur' },
  { label: 'Багахангай', value: 'bagakhangai' },
  { label: 'Баянгол', value: 'bayangol' },
  { label: 'Баянзүрх', value: 'bayanzurkh' },
  { label: 'Налайх', value: 'nalaikh' },
  { label: 'Сонгинохайрхан', value: 'songinokhairkhan' },
  { label: 'Сүхбаатар', value: 'sukhbaatar' },
  { label: 'Хан-Уул', value: 'khan-uul' },
  { label: 'Чингэлтэй', value: 'chingeltei' },
] as const

export type UbDistrict = (typeof UB_DISTRICTS)[number]['value']
