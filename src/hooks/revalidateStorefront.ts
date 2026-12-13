import type { CollectionConfig, GlobalConfig } from 'payload'

import { revalidateStorefront } from '@/lib/revalidate'

/** Admin-д хадгалах, устгах бүрт дэлгүүрийн хуудсуудын кэшийг шинэчилнэ. */
export const revalidateCollectionHooks: CollectionConfig['hooks'] = {
  afterChange: [
    ({ doc }) => {
      revalidateStorefront()
      return doc
    },
  ],
  afterDelete: [
    ({ doc }) => {
      revalidateStorefront()
      return doc
    },
  ],
}

export const revalidateGlobalHooks: GlobalConfig['hooks'] = {
  afterChange: [
    ({ doc }) => {
      revalidateStorefront()
      return doc
    },
  ],
}
