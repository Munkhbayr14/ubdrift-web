import type { ServerProps } from 'payload'

import { DEFAULT_SHOP_NAME } from '@/lib/shop-name'

import { AdminNavLinks } from './AdminNavLinks'

/** Admin-ы зүүн цэс. Компьютер дээр үргэлж харагдана, утсанд товчоор нээгдэнэ. */
export async function AdminNav({ payload, user }: ServerProps) {
  if (!user) return null
  const [settings, { totalDocs: toPrepare }] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0, select: { shopName: true } }),
    payload.count({ collection: 'orders', where: { status: { equals: 'paid' } } }),
  ])

  return <AdminNavLinks shopName={settings.shopName || DEFAULT_SHOP_NAME} toPrepare={toPrepare} />
}
