/** Сэтгэгдлийн төлөв. Зөвхөн `published` нь сайтад харагдана. */
export const REVIEW_STATUSES = [
  { value: 'new', label: 'Шинэ' },
  { value: 'published', label: 'Сайтад байгаа' },
  { value: 'hidden', label: 'Нуусан' },
] as const

export type ReviewStatus = (typeof REVIEW_STATUSES)[number]['value']
