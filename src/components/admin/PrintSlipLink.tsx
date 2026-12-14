'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'

/** Захиалгын дэлгэрэнгүйн дээд мөрөнд: хүргэлтийн хуудсыг шинэ цонхонд нээнэ */
export function PrintSlipLink() {
  const { id } = useDocumentInfo()
  if (!id) return null
  return (
    <Button el="anchor" url={`/print/orders/${id}`} newTab buttonStyle="secondary" size="medium">
      Хэвлэх
    </Button>
  )
}
