import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { cache } from 'react'

import { STOREFRONT_REVALIDATE_SECONDS, STOREFRONT_TAG } from './revalidate'

/** Тохиргоо хадгалагдаагүй үеийн дэлгүүрийн нэр */
export const DEFAULT_SHOP_NAME = 'UB Drift'

const loadSiteSettings = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({ slug: 'site-settings', depth: 1 })
  },
  ['site-settings'],
  { tags: [STOREFRONT_TAG], revalidate: STOREFRONT_REVALIDATE_SECONDS },
)

/** SiteSettings (кэштэй). Admin-д хадгалахад шинэчлэгдэнэ. */
export const getSiteSettings = cache(async () => {
  await connection()
  return loadSiteSettings()
})
