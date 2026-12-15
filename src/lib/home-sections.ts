/*
 * Нүүр хуудасны хэсгүүд. Admin (globals/HomePage) дараалал, гарчиг, харагдах эсэхийг удирдана;
 * энд анхны утгууд байна (global хадгалагдаагүй үед эдгээрээр харагдана).
 */

export const HOME_SECTION_TYPES = [
  { value: 'featured', label: 'Онцлох машинууд' },
  { value: 'new', label: 'Шинэ машинууд' },
  { value: 'sale', label: 'Хямдралтай машинууд' },
  { value: 'categories', label: 'Ангилал' },
  { value: 'advantages', label: 'Яагаад бидээс авах вэ' },
  { value: 'testimonials', label: 'Сэтгэгдэл' },
  { value: 'cta', label: 'Доод уриалга (CTA)' },
] as const

export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number]['value']

/** Угсрах дэлгэцэд: агуулгагүй хэсгийг хэрхэн дүүргэх */
export const EMPTY_SECTION_HINTS: Record<HomeSectionType, string> = {
  featured: 'Машинаа нээж "Онцлох" гэж тэмдэглэвэл энд гарна.',
  new: 'Машинаа нээж "Шинэ" гэж тэмдэглэвэл энд гарна.',
  sale: '"Хямдрал" цэснээс хямдрал нэмбэл хямдарсан машинууд энд гарна.',
  categories: 'Ангилалд машин нэмбэл энд гарна.',
  advantages: '"Яагаад бидээс авах вэ" дотор давуу тал нэмбэл энд гарна.',
  testimonials: '"Сэтгэгдэл" цэснээс хэрэглэгчийн сэтгэгдлийг сайтад гаргавал энд гарна.',
  cta: '"Доод уриалга" дотор товчны бичиг, холбоосыг бөглөвөл энд гарна.',
}

/** Харагдац дээр хэсэг дарсныг формд мэдэгдэх мессеж */
export const HOME_SECTION_CLICK = 'home-section-click'

/** Угсрах дэлгэцийн утасны хэмжээ */
export const PREVIEW_PHONE = { name: 'phone', label: 'Утас', width: 390, height: 844 }

export const ADVANTAGE_ICONS = [
  { value: 'truck', label: 'Хүргэлт' },
  { value: 'shield', label: 'Баталгаа' },
  { value: 'wrench', label: 'Сэлбэг, засвар' },
  { value: 'qr', label: 'QPay төлбөр' },
  { value: 'star', label: 'Од' },
  { value: 'phone', label: 'Утас, зөвлөгөө' },
] as const

export type AdvantageIcon = (typeof ADVANTAGE_ICONS)[number]['value']

export const DEFAULT_HOME_SECTIONS: {
  type: HomeSectionType
  isActive: boolean
  title: string
  subtitle?: string
}[] = [
  { type: 'featured', isActive: true, title: 'Онцлох машинууд' },
  { type: 'new', isActive: true, title: 'Шинээр ирсэн' },
  { type: 'sale', isActive: true, title: 'Хямдралтай' },
  { type: 'categories', isActive: true, title: 'Ангиллаар үзэх' },
  { type: 'advantages', isActive: true, title: 'Яагаад бидээс авах вэ' },
  { type: 'testimonials', isActive: true, title: 'Худалдан авагчдын сэтгэгдэл' },
  { type: 'cta', isActive: true, title: 'Дараагийн дрифтээ эндээс эхлүүл' },
]

export const DEFAULT_ADVANTAGES: { icon: AdvantageIcon; title: string; text: string }[] = [
  { icon: 'truck', title: 'Хүргэлт', text: 'Улаанбаатар хот болон орон нутагт хүргэнэ.' },
  {
    icon: 'shield',
    title: 'Баталгаа',
    text: 'Баталгааны нөхцөлийг худалдан авахаас өмнө тайлбарлаж өгнө.',
  },
  { icon: 'wrench', title: 'Сэлбэг', text: 'Сэлбэг, засварын талаар бидэнтэй холбогдож болно.' },
  { icon: 'qr', title: 'QPay төлбөр', text: 'Банкны аппаараа QR уншуулаад шууд төлнө.' },
]
