import type { Payload } from 'payload'

/**
 * Payload-ийг дуудах мөчид нь л ачаална. Дэлгүүрийн хуудас ихэвчлэн кэшээс уншдаг тул Payload,
 * DB холболт, admin-ий тохиргоог хүлээхгүй: Worker унтаж байгаад сэрэхэд эхний хуудас хурдан гарна.
 */
export async function loadPayload(): Promise<Payload> {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('@payload-config'),
  ])
  return getPayload({ config })
}
