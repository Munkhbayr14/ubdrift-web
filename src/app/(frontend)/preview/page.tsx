import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { HomeView } from '@/components/home/HomeView'

export const metadata: Metadata = { robots: { index: false, follow: false } }

/** Admin-ы "Нүүр хуудас угсрах" дэлгэцийн баруун талын цонх. Зөвхөн нэвтэрсэн admin үзнэ. */
export default async function HomePreviewPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) notFound()

  return <HomeView preview />
}
