import config from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { cache } from 'react'

/** Тохиргоо хадгалагдаагүй үеийн дэлгүүрийн нэр */
export const DEFAULT_SHOP_NAME = 'UB Drift'

/**
 * SiteSettings-ийг нэг хүсэлтэд нэг удаа уншина.
 * Одоохондоо хүсэлт бүрт (dynamic) — кэш нүүр/каталогийн фазад нэмэгдэнэ.
 */
export const getSiteSettings = cache(async () => {
  await connection()
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})
