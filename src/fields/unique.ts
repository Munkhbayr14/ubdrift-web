import type { CollectionSlug, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

/**
 * `unique: true` талбарын давхардлыг validate дотор шалгана.
 * D1 нь UNIQUE алдааг Payload танихуйц code-гүй буцаадаг тул шалгахгүй бол 400 биш 500 алдаа гарна.
 * DB-ийн unique index хамгаалалт хэвээр үлдэнэ.
 */
export function uniqueText(fieldName: string, message: string): TextFieldSingleValidation {
  return async (value, options) => {
    const base = text(value, options)
    if (base !== true) return base
    const { collectionSlug, event, id, req } = options
    // Admin form-ийн товчлуур бүрт DB асуухгүй, зөвхөн хадгалах үед.
    if (!value || !collectionSlug || event === 'onChange') return true
    const { totalDocs } = await req.payload.count({
      collection: collectionSlug as CollectionSlug,
      where: {
        and: [{ [fieldName]: { equals: value } }, ...(id ? [{ id: { not_equals: id } }] : [])],
      },
      overrideAccess: true,
      req,
    })
    return totalDocs === 0 ? true : message
  }
}
