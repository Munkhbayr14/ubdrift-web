import { getCloudflareContext } from '@opennextjs/cloudflare'
import { headers } from 'next/headers'

import { log } from './log'

type LimitedAction = 'order' | 'invoice' | 'review' | 'order-lookup'

export const RATE_LIMIT_MESSAGE = 'Хэт олон удаа оролдлоо. Нэг минут хүлээгээд дахин оролдоно уу.'

/**
 * Нэг IP хаягаас ирэх хүсэлтийг үйлдэл тус бүрт хязгаарлана (wrangler.jsonc → FORM_LIMITER):
 * автомат программ хуурамч захиалга, QPay нэхэмжлэх, сэтгэгдлээр дүүргэхээс сэргийлнэ.
 * Локалд, эсвэл хязгаарлагч өөрөө ажиллахгүй үед зөвшөөрнө: жинхэнэ худалдан авагчийг хаахгүй.
 */
export async function isRateLimited(action: LimitedAction): Promise<boolean> {
  try {
    const limiter = getCloudflareContext().env.FORM_LIMITER
    // Cloudflare өөрөө тавьдаг толгой: клиент хуурамчаар бичиж чадахгүй
    const ip = (await headers()).get('cf-connecting-ip')
    if (!limiter || !ip) return false

    const { success } = await limiter.limit({ key: `${action}:${ip}` })
    if (!success) log('warn', 'rate-limit', 'хэт олон хүсэлт', { action })
    return !success
  } catch {
    return false
  }
}
