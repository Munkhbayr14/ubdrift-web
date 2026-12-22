import Link from 'next/link'

import { ArrowRightIcon } from '@/components/ui/icons'
import { SETTINGS_LINKS } from '@/lib/admin-links'

import styles from './SiteMap.module.css'

type Part = { title: string; hint: string; href: string; className?: string }

/** Сайтын хуудсыг дээрээс доош нь дуурайсан мөрүүд */
const pageParts = (shopName: string): Part[] => [
  {
    title: 'Дээд талын мэдэгдэл',
    hint: 'Хямдрал, зарлалын нарийн мөр',
    href: SETTINGS_LINKS.announcement,
    className: styles.announcement,
  },
  {
    title: shopName,
    hint: 'Дэлгүүрийн нэр, лого',
    href: SETTINGS_LINKS.brand,
    className: styles.brand,
  },
  {
    title: 'Том зураг (баннер)',
    hint: 'Зураг эсвэл видео, дээрх том бичиг, товч',
    href: '/admin/collections/banners',
    className: styles.banner,
  },
  {
    title: 'Нүүр хуудасны хэсгүүд',
    hint: 'Гарчиг, дараалал, аль хэсэг харагдах',
    href: '/admin/globals/home-page',
    className: styles.sections,
  },
  {
    title: 'Доод хэсэг',
    hint: 'Утас, хаяг, Facebook, Instagram',
    href: SETTINGS_LINKS.contact,
    className: styles.footer,
  },
]

const OTHER_PARTS: Part[] = [
  {
    title: 'Машины зураг, үнэ, тайлбар',
    hint: 'Машинаа нээгээд засна',
    href: '/admin/collections/products',
  },
  {
    title: 'Хямдрал зарлах',
    hint: 'Хувь эсвэл төгрөгөөр, хугацаатай',
    href: '/admin/collections/discounts',
  },
  {
    title: 'Ангиллын нэр, зураг',
    hint: 'Сайтын "Ангилал" хуудас',
    href: '/admin/collections/categories',
  },
  {
    title: 'Хүргэлтийн үнэ',
    hint: 'Дүүрэг, орон нутаг, үнэгүй хүргэлт',
    href: SETTINGS_LINKS.delivery,
  },
  {
    title: 'Хэрэглэгчийн сэтгэгдэл',
    hint: 'Сайтад гаргах, нуух',
    href: '/admin/collections/testimonials',
  },
]

/** "Энийг хаанаас солих вэ?" гэдэгт хариулна: сайтын зураглал дээр дарахад засах хуудас нээгдэнэ. */
export function SiteMap({ shopName }: { shopName: string }) {
  return (
    <section>
      <h2>Сайтаа өөрчлөх</h2>
      <p className={styles.intro}>Солих гэж байгаа хэсэг дээрээ дарна уу.</p>
      <div className={styles.layout}>
        <PartList parts={pageParts(shopName)} className={styles.page} />
        <PartList parts={OTHER_PARTS} className={styles.others} />
      </div>
    </section>
  )
}

function PartList({ parts, className }: { parts: Part[]; className: string }) {
  return (
    <ul className={className}>
      {parts.map(({ title, hint, href, className: partClass }) => (
        <li key={href}>
          <Link href={href} className={partClass}>
            <span>
              <strong>{title}</strong>
              <span className={styles.hint}>{hint}</span>
            </span>
            <ArrowRightIcon width="20" height="20" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
