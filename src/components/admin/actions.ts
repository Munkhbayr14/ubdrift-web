'use server'

import config from '@payload-config'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { FREE_DELIVERY_CONFIRMED } from '@/lib/setup-tasks'

/**
 * 0₮ нь "бөглөөгүй" биш, хүргэлт үнэхээр үнэгүй гэдгийг баталж дутуу ажлаас хасна.
 * Payload-ийн usePreferences D1 дээр шинэ түлхүүрийг хадгалдаггүй (3.96) тул шууд үүсгэнэ.
 */
export async function confirmFreeDelivery() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return

  await payload.create({
    collection: 'payload-preferences',
    data: {
      key: FREE_DELIVERY_CONFIRMED,
      value: true,
      user: { relationTo: 'users', value: user.id },
    },
    user,
  })
  revalidatePath('/admin')
}
