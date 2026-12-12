import type { Product } from '@/payload-types'

/*
 * ЖИШЭЭ (MOCK) ӨГӨГДӨЛ — зөвхөн local хөгжүүлэлт, туршилтад.
 * Нэр, үнэ, сэтгэгдэл бүгд зохиомол. SKU нь "SEED-" угтвартай тул жинхэнэ бараанаас ялгагдана.
 */

export type SeedCategoryKey = 'rwd' | 'awd' | 'mini'

export const SEED_CATEGORIES: ReadonlyArray<{
  key: SeedCategoryKey
  name: string
  description: string
  color: string
  order: number
}> = [
  {
    key: 'rwd',
    name: 'Дрифт машин (RWD)',
    description: 'Арын хөтлөгчтэй, жинхэнэ дрифтэд зориулсан машинууд.',
    color: '#dc2626',
    order: 1,
  },
  {
    key: 'awd',
    name: '4WD машин',
    description: 'Анхлан суралцагчдад тохиромжтой, тогтвортой 4WD машинууд.',
    color: '#2563eb',
    order: 2,
  },
  {
    key: 'mini',
    name: 'Мини машин',
    description: 'Гэртээ, ширээн дээр дрифт хийх 1:24–1:28 масштабын машинууд.',
    color: '#16a34a',
    order: 3,
  },
]

type SeedProduct = {
  title: string
  sku: string
  category: SeedCategoryKey
  scale: Product['scale']
  price: number
  stock: number
  isFeatured: boolean
  isNew: boolean
  color: string
  shortDescription: string
  specs: Array<{ label: string; value: string }>
}

const specs = (drive: string, motor: string, battery: string) => [
  { label: 'Хөтлөгч', value: drive },
  { label: 'Мотор', value: motor },
  { label: 'Батарей', value: battery },
  { label: 'Пульт', value: '2.4GHz' },
]

export const SEED_IN_BOX = ['Машин', 'Пульт', 'Батарей', 'Цэнэглэгч']

export const SEED_PRODUCTS: ReadonlyArray<SeedProduct> = [
  {
    title: 'Drift Pro RWD — Хар',
    sku: 'SEED-RWD-001',
    category: 'rwd',
    scale: '1:10',
    price: 1_250_000,
    stock: 4,
    isFeatured: true,
    isNew: true,
    color: '#3f3f46',
    shortDescription: 'Gyro-той, brushless моторт, тэмцээний түвшний RWD дрифт машин.',
    specs: specs('RWD', 'Brushless', '2S LiPo 7.4V'),
  },
  {
    title: 'Street Drift RWD — Цагаан',
    sku: 'SEED-RWD-002',
    category: 'rwd',
    scale: '1:10',
    price: 980_000,
    stock: 6,
    isFeatured: true,
    isNew: false,
    color: '#a1a1aa',
    shortDescription: 'Гудамжны загварын их биетэй, тохируулахад хялбар RWD машин.',
    specs: specs('RWD', 'Brushless', '2S LiPo 7.4V'),
  },
  {
    title: 'Touge RWD — Улаан',
    sku: 'SEED-RWD-003',
    category: 'rwd',
    scale: '1:10',
    price: 1_450_000,
    stock: 2,
    isFeatured: false,
    isNew: true,
    color: '#dc2626',
    shortDescription: 'Хөнгөн нүүрстөрөгчийн рамтай, нарийн тохиргоотой RWD машин.',
    specs: specs('RWD', 'Brushless', '2S LiPo 7.4V'),
  },
  {
    title: 'Kit RWD (угсраагүй)',
    sku: 'SEED-RWD-004',
    category: 'rwd',
    scale: '1:10',
    price: 690_000,
    stock: 0,
    isFeatured: false,
    isNew: false,
    color: '#ea580c',
    shortDescription: 'Өөрөө угсрах иж бүрдэл. Мотор, электрон хэсэг тусдаа.',
    specs: specs('RWD', 'Тусдаа', 'Тусдаа'),
  },
  {
    title: 'Rally 4WD — Цэнхэр',
    sku: 'SEED-AWD-001',
    category: 'awd',
    scale: '1:10',
    price: 760_000,
    stock: 5,
    isFeatured: true,
    isNew: false,
    color: '#2563eb',
    shortDescription: 'Тогтвортой 4WD, дрифт болон замын бус хоёуланд тохиромжтой.',
    specs: specs('4WD', 'Brushed', '2S LiPo 7.4V'),
  },
  {
    title: 'Starter 4WD — Шар',
    sku: 'SEED-AWD-002',
    category: 'awd',
    scale: '1:16',
    price: 289_000,
    stock: 12,
    isFeatured: false,
    isNew: true,
    color: '#ca8a04',
    shortDescription: 'Анхлан суралцагчдад: бат бөх, засвар бага шаарддаг.',
    specs: specs('4WD', 'Brushed', 'NiMH 7.2V'),
  },
  {
    title: 'Mini Drift 1:24 — Ногоон',
    sku: 'SEED-MINI-001',
    category: 'mini',
    scale: '1:24',
    price: 149_000,
    stock: 15,
    isFeatured: true,
    isNew: false,
    color: '#16a34a',
    shortDescription: 'Гэртээ дрифт хийх gyro-той мини машин.',
    specs: specs('RWD', 'Brushed', 'USB цэнэглэгддэг'),
  },
  {
    title: 'Desk Drift 1:28 — Ягаан',
    sku: 'SEED-MINI-002',
    category: 'mini',
    scale: '1:28',
    price: 89_000,
    stock: 20,
    isFeatured: false,
    isNew: true,
    color: '#db2777',
    shortDescription: 'Ширээн дээр багтах хамгийн жижиг дрифт машин.',
    specs: specs('RWD', 'Brushed', 'USB цэнэглэгддэг'),
  },
]

/** RWD ангилалд 15%, өнөөдрөөс 14 хоног */
export const SEED_DISCOUNT = {
  name: 'Өвлийн хямдрал',
  type: 'percent',
  value: 15,
  category: 'rwd',
  days: 14,
} as const

export const SEED_TESTIMONIALS: ReadonlyArray<{
  name: string
  text: string
  rating: number
  productSku?: string
}> = [
  {
    name: 'Бат-Эрдэнэ',
    text: 'Машин маш хурдан ирсэн, савлагаа сайн. Gyro-той болохоор дрифт хийхэд амар байна.',
    rating: 5,
    productSku: 'SEED-RWD-001',
  },
  {
    name: 'Сарнай',
    text: 'Хүүдээ бэлэг авсан. Угсрахад зөвлөгөө өгч тусалсанд баярлалаа.',
    rating: 5,
    productSku: 'SEED-AWD-002',
  },
  {
    name: 'Төмөрбаатар',
    text: 'Чанар сайн, сэлбэг нь бэлэн байдаг нь таалагдсан. Хүргэлт нэг өдөр хоцорсон.',
    rating: 4,
  },
  {
    name: 'Ану',
    text: 'Мини машин нь ширээн дээр тоглоход яг тохирсон. QPay-ээр төлөхөд амархан.',
    rating: 5,
    productSku: 'SEED-MINI-001',
  },
]

export const SEED_BANNERS = {
  image: {
    heading: 'Өвлийн дрифт улирал',
    subheading: 'RWD машинууд 15% хямдралтай',
    ctaLabel: 'Машинууд үзэх',
    ctaLink: '/cars',
    color: '#7c2d12',
    order: 1,
  },
  video: {
    heading: 'Дрифтийг бодитоор мэдэр',
    subheading: 'Шинэ машинуудыг үзээрэй',
    ctaLabel: 'Шинэ машинууд',
    ctaLink: '/cars',
    color: '#1e3a8a',
    order: 2,
  },
} as const
