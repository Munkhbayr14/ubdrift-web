/*
 * Сагсны state (client). Зөвхөн productId, qty хадгална: үнэ, нэр, зургийг
 * /api/cart/quote-оос авна (клиентийн үнэд итгэхгүй).
 */

export const CART_STORAGE_KEY = 'ubdrift-cart-v1'
/** Нэг мөрийн дээд тоо (үлдэгдэл үүнээс их байсан ч) */
export const MAX_LINE_QTY = 99
/** Сагсанд байж болох өөр барааны дээд тоо */
export const MAX_CART_LINES = 50

export type CartItem = { productId: number; qty: number }

export type CartState = {
  items: CartItem[]
  /** localStorage-ээс уншсан эсэх. Түүнээс өмнө тоо харуулахгүй (hydration mismatch-ээс сэргийлнэ). */
  hydrated: boolean
}

export type CartAction =
  | { type: 'hydrate'; items: CartItem[] }
  | { type: 'add'; productId: number; qty: number; max: number }
  | { type: 'setQty'; productId: number; qty: number; max: number }
  | { type: 'remove'; productId: number }
  | { type: 'clear' }

export const initialCartState: CartState = { items: [], hydrated: false }

function clampQty(qty: number, max: number): number {
  return Math.max(0, Math.min(Math.floor(qty), Math.floor(max), MAX_LINE_QTY))
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'hydrate':
      return { items: action.items, hydrated: true }

    case 'add': {
      const existing = state.items.find((item) => item.productId === action.productId)
      const qty = clampQty((existing?.qty ?? 0) + action.qty, action.max)
      if (existing) {
        if (qty === existing.qty) return state
        return {
          ...state,
          items: state.items.map((item) =>
            item.productId === action.productId ? { ...item, qty } : item,
          ),
        }
      }
      if (qty < 1 || state.items.length >= MAX_CART_LINES) return state
      return { ...state, items: [...state.items, { productId: action.productId, qty }] }
    }

    case 'setQty': {
      const qty = Math.max(1, clampQty(action.qty, action.max))
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId ? { ...item, qty } : item,
        ),
      }
    }

    case 'remove':
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.productId),
      }

    case 'clear':
      return state.items.length === 0 ? state : { ...state, items: [] }
  }
}

/** Тухайн барааг сагсанд хэдээр нэмж болох вэ (үлдэгдэл − сагсанд байгаа) */
export function remainingQty(items: readonly CartItem[], productId: number, stock: number) {
  const inCart = items.find((item) => item.productId === productId)?.qty ?? 0
  return Math.max(0, Math.min(stock, MAX_LINE_QTY) - inCart)
}

export function cartCount(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0)
}

/** localStorage-ийн утгыг шалгаж уншина; эвдэрсэн/хуучин бол хоосон сагс. */
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return []
  try {
    const data: unknown = JSON.parse(raw)
    const items = (data as { items?: unknown })?.items
    if (!Array.isArray(items)) return []
    const seen = new Set<number>()
    const result: CartItem[] = []
    for (const entry of items) {
      const { productId, qty } = (entry ?? {}) as Record<string, unknown>
      if (!Number.isInteger(productId) || !Number.isInteger(qty)) continue
      const id = productId as number
      const count = Math.min(qty as number, MAX_LINE_QTY)
      if (id < 1 || count < 1 || seen.has(id)) continue
      seen.add(id)
      result.push({ productId: id, qty: count })
      if (result.length >= MAX_CART_LINES) break
    }
    return result
  } catch {
    return []
  }
}

export function serializeCart(items: readonly CartItem[]): string {
  return JSON.stringify({ items: items.map(({ productId, qty }) => ({ productId, qty })) })
}
