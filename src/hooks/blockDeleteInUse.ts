import { APIError, type CollectionBeforeDeleteHook, type CollectionSlug, type Where } from 'payload'

type Usage = {
  collection: CollectionSlug
  /** Устгах гэж буй бичлэгийг заавал хэрэглэдэг бичлэгүүд */
  where: (id: number | string) => Where
  message: (count: number) => string
}

/**
 * Заавал бөглөх холбоостой (NOT NULL) бичлэгийг устгавал D1 ойлгомжгүй 500 алдаа өгдөг.
 * Оронд нь юуг эхлээд өөрчлөхийг admin-д хэлнэ.
 */
export function blockDeleteInUse({
  collection,
  where,
  message,
}: Usage): CollectionBeforeDeleteHook {
  return async ({ id, req }) => {
    const { totalDocs } = await req.payload.count({ collection, where: where(id), req })
    if (totalDocs > 0) throw new APIError(message(totalDocs), 400, null, true)
  }
}
