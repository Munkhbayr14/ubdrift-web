'use client'

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import type { CartQuote, QuoteWarning } from './quote'
import {
  CART_STORAGE_KEY,
  cartCount,
  cartReducer,
  initialCartState,
  parseStoredCart,
  remainingQty,
  serializeCart,
  type CartItem,
} from './state'

type QuoteStatus = 'idle' | 'loading' | 'error'

type AddOptions = {
  /** Нэмсний дараа drawer нээх эсэх ("Шууд авах" үед false) */
  openDrawer?: boolean
}

type CartContextValue = {
  items: CartItem[]
  /** localStorage уншигдсан эсэх. false үед тоо, мөр харуулахгүй. */
  hydrated: boolean
  count: number
  add: (productId: number, qty: number, stock: number, options?: AddOptions) => void
  setQty: (productId: number, qty: number, stock: number) => void
  remove: (productId: number) => void
  /** Төлбөр амжилттай болсны дараа сагсыг хоосолно */
  clear: () => void

  quote: CartQuote | null
  quoteStatus: QuoteStatus
  /** Quote нь одоогийн сагстай таарч байгаа эсэх (debounce/ачаалал дуусаагүй бол false) */
  quoteFresh: boolean
  /** Сүүлийн quote-ын анхааруулга + автоматаар засагдсан (тоо багассан, үнэ өөрчлөгдсөн) мэдэгдлүүд */
  warnings: QuoteWarning[]
  refreshQuote: () => void
  /** /cart хуудас mount байх үед quote татна (unmount-д буцаана) */
  watchQuote: () => () => void

  drawerOpen: boolean
  /** Drawer-ийн дээд талын мэдэгдэл ("Сагсанд нэмэгдлээ") */
  drawerNotice: string | null
  openDrawer: () => void
  closeDrawer: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const value = use(CartContext)
  if (!value) throw new Error('useCart: CartProvider дотор ашиглана')
  return value
}

const QUOTE_DEBOUNCE_MS = 250

function warningKey(warning: QuoteWarning): string {
  return `${warning.productId}:${warning.kind}`
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState)
  const { items, hydrated } = state

  const [quote, setQuote] = useState<CartQuote | null>(null)
  const [quoteStatus, setQuoteStatus] = useState<QuoteStatus>('idle')
  const [refreshKey, setRefreshKey] = useState(0)
  const [watchers, setWatchers] = useState(0)
  /** Сагсыг автоматаар зассаны дараах quote-д алга болох анхааруулгууд (хэрэглэгч өөрчлөх хүртэл) */
  const [stickyWarnings, setStickyWarnings] = useState<QuoteWarning[]>([])
  /** productId → сүүлд харуулсан нэгжийн үнэ ("үнэ өөрчлөгдсөн" анхааруулгад, хадгалахгүй) */
  const seenPrices = useRef(new Map<number, number>())

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerNotice, setDrawerNotice] = useState<string | null>(null)

  // localStorage-ээс уншина (зөвхөн клиент дээр, hydration-ий дараа)
  useEffect(() => {
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(CART_STORAGE_KEY)
    } catch {
      // Private mode гэх мэт: хоосон сагсаар үргэлжилнэ
    }
    dispatch({ type: 'hydrate', items: parseStoredCart(stored) })

    // Өөр tab-д сагс өөрчлөгдвөл энд ч шинэчилнэ
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        dispatch({ type: 'hydrate', items: parseStoredCart(event.newValue) })
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(items))
    } catch {
      // Хадгалж чадахгүй бол санах ойд л үлдэнэ
    }
  }, [hydrated, items])

  // Quote: drawer нээлттэй эсвэл /cart хуудсанд, сагс өөрчлөгдөх бүрт серверээс авна
  const quoteActive = hydrated && (drawerOpen || watchers > 0)
  const itemsKey = serializeCart(items)

  useEffect(() => {
    if (!quoteActive) return
    const requestItems = parseStoredCart(itemsKey)
    // Хоосон сагсанд quote хэрэггүй (UI хоосон төлөвийг харуулна)
    if (requestItems.length === 0) return

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setQuoteStatus('loading')
      try {
        const response = await fetch('/api/cart/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: requestItems.map((item) => ({
              ...item,
              seenPrice: seenPrices.current.get(item.productId),
            })),
          }),
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`quote ${response.status}`)
        const next = (await response.json()) as CartQuote

        for (const line of next.lines) {
          if (line.available) seenPrices.current.set(line.productId, line.unitFinalPrice)
        }
        // Засагдах анхааруулгуудыг хадгалж үлдээнэ (дараагийн quote-д алга болох тул)
        const fixable = next.warnings.filter((w) => w.kind !== 'unavailable')
        if (fixable.length > 0) {
          setStickyWarnings((prev) => {
            const keys = new Set(fixable.map(warningKey))
            return [...prev.filter((w) => !keys.has(warningKey(w))), ...fixable]
          })
        }
        // Үлдэгдлээс их тоог сагсанд ч засна (header-ийн тоо зөв байх)
        for (const line of next.lines) {
          const requested = requestItems.find((item) => item.productId === line.productId)
          if (line.available && requested && line.qty < requested.qty) {
            dispatch({ type: 'setQty', productId: line.productId, qty: line.qty, max: line.stock })
          }
        }
        setQuote(next)
        setQuoteStatus('idle')
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error)
          setQuoteStatus('error')
        }
      }
    }, QUOTE_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [quoteActive, itemsKey, refreshKey])

  // Tab руу буцаж ирэхэд (admin-д үнэ өөрчлөгдсөн байж болно) дахин тооцно
  useEffect(() => {
    if (!quoteActive) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') setRefreshKey((key) => key + 1)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [quoteActive])

  const add = useCallback(
    (productId: number, qty: number, stock: number, options: AddOptions = {}) => {
      const remaining = remainingQty(items, productId, stock)
      const added = Math.min(qty, remaining)
      if (added > 0) {
        dispatch({ type: 'add', productId, qty: added, max: stock })
        setStickyWarnings([])
      }
      if (options.openDrawer === false) return
      setDrawerNotice(
        added === 0
          ? 'Энэ барааны үлдэгдэл бүгд сагсанд байна.'
          : added < qty
            ? `Үлдэгдэл хүрэлцэхгүй тул ${added} ширхэг нэмлээ.`
            : 'Сагсанд нэмэгдлээ.',
      )
      setDrawerOpen(true)
    },
    [items],
  )

  const setQty = useCallback((productId: number, qty: number, stock: number) => {
    dispatch({ type: 'setQty', productId, qty, max: stock })
    setStickyWarnings([])
  }, [])

  const remove = useCallback((productId: number) => {
    dispatch({ type: 'remove', productId })
    setStickyWarnings([])
  }, [])

  const clear = useCallback(() => {
    dispatch({ type: 'clear' })
    setStickyWarnings([])
  }, [])

  const watchQuote = useCallback(() => {
    setWatchers((n) => n + 1)
    return () => setWatchers((n) => n - 1)
  }, [])

  const quoteFresh =
    quote !== null &&
    quoteStatus === 'idle' &&
    quote.lines.length === items.length &&
    items.every((item) => {
      const line = quote.lines.find((l) => l.productId === item.productId)
      return line !== undefined && (!line.available || line.qty === item.qty)
    })

  const quoteWarnings = quote?.warnings ?? []
  const quoteKeys = new Set(quoteWarnings.map(warningKey))
  const warnings = [
    ...quoteWarnings,
    ...stickyWarnings.filter((w) => !quoteKeys.has(warningKey(w))),
  ]
    // Сагснаас хасагдсан барааны анхааруулгыг харуулахгүй
    .filter((w) => items.some((item) => item.productId === w.productId))

  return (
    <CartContext
      value={{
        items,
        hydrated,
        count: cartCount(items),
        add,
        setQty,
        remove,
        clear,
        quote,
        quoteStatus,
        quoteFresh,
        warnings,
        refreshQuote: () => setRefreshKey((key) => key + 1),
        watchQuote,
        drawerOpen,
        drawerNotice,
        openDrawer: () => {
          setDrawerNotice(null)
          setDrawerOpen(true)
        },
        closeDrawer: () => {
          setDrawerOpen(false)
          setStickyWarnings([])
        },
      }}
    >
      {children}
    </CartContext>
  )
}
