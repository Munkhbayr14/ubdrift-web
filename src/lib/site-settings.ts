import { unstable_cache } from 'next/cache'
import { connection } from 'next/server'
import { cache } from 'react'

import { loadPayload } from './payload'
import { STOREFRONT_REVALIDATE_SECONDS, STOREFRONT_TAG } from './revalidate'

const loadSiteSettings = unstable_cache(
  async () => {
    const payload = await loadPayload()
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
