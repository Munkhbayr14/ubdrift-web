import config from '@payload-config'
import { getPayload } from 'payload'

import { loadCartQuote } from '@/lib/cart/load-quote'
import { parseQuoteRequest } from '@/lib/cart/quote'

/**
 * POST /api/cart/quote — сагсны үнийн санал.
 * Body: { items: [{ productId, qty, seenPrice? }] }. Үнэ, үлдэгдэл, хямдралыг серверт дахин тооцно.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'JSON body буруу байна' }, { status: 400 })
  }

  const parsed = parseQuoteRequest(body)
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 })

  const payload = await getPayload({ config })
  const { quote } = await loadCartQuote(payload, parsed.items)
  return Response.json(quote, { headers: { 'Cache-Control': 'no-store' } })
}
