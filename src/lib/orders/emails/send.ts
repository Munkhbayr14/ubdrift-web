import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { isEmailConfigured, sendEmail } from '../../email/client'
import { errorMessage, log } from '../../log'
import { DEFAULT_SHOP_NAME } from '../../shop-name'
import { getSiteOrigin } from '../../site-url'
import { adminPaidEmail, customerPaidEmail } from './template'

/** Мэдэгдэл авах хаяг: Тохиргоо → "Захиалгын мэдэгдэл авах имэйл", хоосон бол бүх admin хэрэглэгч */
async function adminRecipients(payload: Payload, orderEmail: string | null | undefined) {
  if (orderEmail) return [orderEmail]
  const { docs } = await payload.find({
    collection: 'users',
    select: { email: true },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  return docs.map((user) => user.email)
}

/**
 * Төлбөр амжилттай болоход захиалагч болон admin-д имэйл илгээнэ. Имэйл амжилтгүй болсон ч
 * захиалга төлөгдсөн хэвээр үлдэх ёстой тул алдааг шидэхгүй, зөвхөн log-д бичнэ.
 */
export async function sendPaidEmails(payload: Payload, order: Order): Promise<void> {
  if (!isEmailConfigured()) {
    log('warn', 'orders.email', 'BREVO_API_KEY, EMAIL_FROM тохируулаагүй тул имэйл илгээсэнгүй', {
      orderNumber: order.orderNumber,
    })
    return
  }

  try {
    const [settings, origin] = await Promise.all([
      payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }),
      getSiteOrigin(),
    ])
    const senderName = settings.shopName || DEFAULT_SHOP_NAME
    const input = { order, shopName: senderName, shopPhone: settings.phone ?? null, origin }
    const customerEmail = order.customer.email

    const jobs = [
      {
        kind: 'admin',
        send: async () =>
          sendEmail({
            ...adminPaidEmail(input),
            senderName,
            to: await adminRecipients(payload, settings.orderEmail),
            replyTo: customerEmail ?? undefined,
          }),
      },
      // Имэйл заавал болохоос өмнөх хуучин захиалгад имэйл байхгүй
      ...(customerEmail
        ? [
            {
              kind: 'customer',
              send: () =>
                sendEmail({
                  ...customerPaidEmail(input),
                  senderName,
                  to: [customerEmail],
                  replyTo: settings.orderEmail ?? undefined,
                }),
            },
          ]
        : []),
    ]

    const results = await Promise.allSettled(jobs.map((job) => job.send()))
    results.forEach((result, index) => {
      const data = { orderNumber: order.orderNumber, kind: jobs[index].kind }
      if (result.status === 'fulfilled') log('info', 'orders.email', 'имэйл илгээлээ', data)
      else {
        log('error', 'orders.email', 'имэйл илгээж чадсангүй', {
          ...data,
          error: errorMessage(result.reason),
        })
      }
    })
  } catch (error) {
    log('error', 'orders.email', 'имэйл бэлтгэж чадсангүй', {
      orderNumber: order.orderNumber,
      error: errorMessage(error),
    })
  }
}
