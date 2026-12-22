import type { Payload } from 'payload'

import { SETTINGS_LINKS } from './admin-links'

/** "Хүргэлт үнэгүй" гэж баталсныг хадгалах Payload preference (components/admin/actions.ts) */
export const FREE_DELIVERY_CONFIRMED = 'free-delivery-confirmed'

export type SetupTask = {
  id: 'product' | 'banner' | 'contact' | 'delivery' | 'email'
  label: string
  hint: string
  href: string
  done: boolean
}

/** Дэлгүүр зарж эхлэхэд хэрэгтэй тохиргоо. Бүгд хийгдсэн бол admin нүүрэнд харагдахгүй. */
export async function getSetupTasks(payload: Payload): Promise<SetupTask[]> {
  const [settings, products, banners, freeDelivery] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.count({ collection: 'products', where: { status: { equals: 'published' } } }),
    payload.count({ collection: 'banners', where: { isActive: { equals: true } } }),
    payload.count({
      collection: 'payload-preferences',
      where: { key: { equals: FREE_DELIVERY_CONFIRMED } },
    }),
  ])
  const { delivery } = settings

  return [
    {
      id: 'product',
      label: 'Машин нэмэх',
      hint: 'Зураг, үнэ, үлдэгдлээ оруулаад "Сайтад харагдана" болгоно',
      href: '/admin/collections/products/create',
      done: products.totalDocs > 0,
    },
    {
      id: 'banner',
      label: 'Нүүр хуудасны баннер тавих',
      hint: 'Сайтын хамгийн дээд талын том зураг эсвэл видео',
      href: '/admin/collections/banners/create',
      done: banners.totalDocs > 0,
    },
    {
      id: 'contact',
      label: 'Утас, хаягаа оруулах',
      hint: 'Захиалагч холбогдох утас сайтын доод хэсэгт гарна',
      href: SETTINGS_LINKS.contact,
      done: Boolean(settings.phone && settings.address),
    },
    {
      id: 'delivery',
      label: 'Хүргэлтийн үнэ тохируулах',
      hint: 'Одоогоор 0₮: захиалагчид хүргэлт үнэгүй гэж харагдана',
      href: SETTINGS_LINKS.delivery,
      done: Boolean(
        delivery?.flatFee ||
        delivery?.countrysideFee ||
        delivery?.mode === 'per_district' ||
        freeDelivery.totalDocs > 0,
      ),
    },
    {
      id: 'email',
      label: 'Захиалгын мэдэгдэл авах имэйл',
      hint: 'Захиалга төлөгдөх бүрт энэ хаяг руу мэдэгдэнэ',
      href: SETTINGS_LINKS.email,
      done: Boolean(settings.orderEmail),
    },
  ]
}
