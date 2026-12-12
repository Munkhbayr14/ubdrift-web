import { describe, expect, it } from 'vitest'

import {
  cartCount,
  cartReducer,
  initialCartState,
  MAX_LINE_QTY,
  parseStoredCart,
  remainingQty,
  serializeCart,
  type CartState,
} from './state'

const withItems = (items: CartState['items']): CartState => ({ items, hydrated: true })

describe('cartReducer', () => {
  it('hydrate: localStorage-ийн мөрүүдийг тавьж hydrated болгоно', () => {
    const state = cartReducer(initialCartState, {
      type: 'hydrate',
      items: [{ productId: 1, qty: 2 }],
    })
    expect(state).toEqual({ items: [{ productId: 1, qty: 2 }], hydrated: true })
  })

  it('add: шинэ мөр нэмнэ, байгаа бол тоог нэмэгдүүлнэ', () => {
    let state = cartReducer(withItems([]), { type: 'add', productId: 1, qty: 1, max: 5 })
    state = cartReducer(state, { type: 'add', productId: 1, qty: 2, max: 5 })
    state = cartReducer(state, { type: 'add', productId: 2, qty: 1, max: 5 })
    expect(state.items).toEqual([
      { productId: 1, qty: 3 },
      { productId: 2, qty: 1 },
    ])
  })

  it('add: үлдэгдлээс илүү нэмэгдэхгүй', () => {
    const state = cartReducer(withItems([{ productId: 1, qty: 2 }]), {
      type: 'add',
      productId: 1,
      qty: 5,
      max: 3,
    })
    expect(state.items).toEqual([{ productId: 1, qty: 3 }])
  })

  it('add: үлдэгдэл 0 эсвэл аль хэдийн дээд хэмжээнд хүрсэн бол state өөрчлөгдөхгүй', () => {
    const empty = withItems([])
    expect(cartReducer(empty, { type: 'add', productId: 1, qty: 1, max: 0 })).toBe(empty)
    const full = withItems([{ productId: 1, qty: 3 }])
    expect(cartReducer(full, { type: 'add', productId: 1, qty: 1, max: 3 })).toBe(full)
  })

  it('setQty: 1…max хооронд барина', () => {
    const state = withItems([{ productId: 1, qty: 2 }])
    expect(cartReducer(state, { type: 'setQty', productId: 1, qty: 10, max: 4 }).items[0].qty).toBe(
      4,
    )
    expect(cartReducer(state, { type: 'setQty', productId: 1, qty: 0, max: 4 }).items[0].qty).toBe(
      1,
    )
    expect(
      cartReducer(state, { type: 'setQty', productId: 1, qty: 500, max: 1000 }).items[0].qty,
    ).toBe(MAX_LINE_QTY)
  })

  it('remove', () => {
    const state = withItems([
      { productId: 1, qty: 1 },
      { productId: 2, qty: 1 },
    ])
    expect(cartReducer(state, { type: 'remove', productId: 1 }).items).toEqual([
      { productId: 2, qty: 1 },
    ])
  })

  it('clear: бүгдийг хоосолно, хоосон бол ижил state', () => {
    const state = withItems([{ productId: 1, qty: 2 }])
    expect(cartReducer(state, { type: 'clear' }).items).toEqual([])
    const empty = withItems([])
    expect(cartReducer(empty, { type: 'clear' })).toBe(empty)
  })
})

describe('remainingQty, cartCount', () => {
  it('сагсанд байгааг хасаж тооцно', () => {
    const items = [{ productId: 1, qty: 2 }]
    expect(remainingQty(items, 1, 5)).toBe(3)
    expect(remainingQty(items, 1, 1)).toBe(0)
    expect(remainingQty(items, 2, 5)).toBe(5)
    expect(cartCount([...items, { productId: 3, qty: 4 }])).toBe(6)
  })
})

describe('parseStoredCart', () => {
  it('serialize → parse буцаад ижил', () => {
    const items = [
      { productId: 1, qty: 2 },
      { productId: 7, qty: 1 },
    ]
    expect(parseStoredCart(serializeCart(items))).toEqual(items)
  })

  it('эвдэрсэн, буруу утгыг хаяна', () => {
    expect(parseStoredCart(null)).toEqual([])
    expect(parseStoredCart('{not json')).toEqual([])
    expect(parseStoredCart('{"items":"x"}')).toEqual([])
    expect(
      parseStoredCart(
        JSON.stringify({
          items: [
            { productId: 1, qty: 2, price: 5 },
            { productId: '2', qty: 1 },
            { productId: 3, qty: 0 },
            { productId: 1, qty: 9 },
            { productId: 4, qty: 1000 },
            null,
          ],
        }),
      ),
    ).toEqual([
      { productId: 1, qty: 2 },
      { productId: 4, qty: MAX_LINE_QTY },
    ])
  })
})
