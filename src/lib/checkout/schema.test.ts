import { describe, expect, it } from 'vitest'

import { validateCheckout } from './schema'

const valid = {
  name: '  Бат  ',
  phone: '9911 2233',
  email: ' Bat@Example.com ',
  deliveryMethod: 'ub_delivery',
  district: 'bayangol',
  address: '3-р хороо, 15-р байр',
  note: '',
}

describe('validateCheckout', () => {
  it('зөв өгөгдлийг цэвэрлэж буцаана', () => {
    expect(validateCheckout(valid)).toEqual({
      ok: true,
      data: {
        name: 'Бат',
        phone: '99112233',
        email: 'bat@example.com',
        deliveryMethod: 'ub_delivery',
        district: 'bayangol',
        address: '3-р хороо, 15-р байр',
        note: null,
      },
    })
  })

  it('хоосон оролтод талбар бүрийн алдаа', () => {
    const result = validateCheckout({})
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual([
        'deliveryMethod',
        'email',
        'name',
        'phone',
      ])
    }
  })

  it('утас 8 оронтой байх ёстой', () => {
    for (const phone of ['9911223', '991122334', 'abcdefgh', '+97699112233']) {
      const result = validateCheckout({ ...valid, phone })
      expect(result.ok ? null : result.errors.phone).toBe('8 оронтой утасны дугаар оруулна уу')
    }
  })

  it('имэйл заавал, зөв хэлбэртэй байна', () => {
    for (const email of ['', 'bat', 'bat@', 'bat@gmail', 'b at@gmail.com', 'a@b.mn,c@d.mn']) {
      const result = validateCheckout({ ...valid, email })
      expect(result.ok ? null : result.errors.email, email).toBeDefined()
      expect(result.ok, email).toBe(false)
    }
    expect(validateCheckout({ ...valid, email: 'bat.erdene+rc@mail.ubdrift.mn' }).ok).toBe(true)
  })

  it('УБ хүргэлтэд дүүрэг, хаяг заавал', () => {
    const result = validateCheckout({ ...valid, district: 'tokyo', address: ' ' })
    expect(result.ok ? null : Object.keys(result.errors).sort()).toEqual(['address', 'district'])
  })

  it('орон нутагт хаяг заавал, дүүрэг хадгалахгүй', () => {
    const result = validateCheckout({ ...valid, deliveryMethod: 'countryside' })
    expect(result.ok && result.data.district).toBeNull()
    const missing = validateCheckout({ ...valid, deliveryMethod: 'countryside', address: '' })
    expect(missing.ok ? null : missing.errors.address).toBe('Аймаг, сум, хаягаа оруулна уу')
  })

  it('очиж авах үед хаяг, дүүрэг шаардахгүй, хадгалахгүй', () => {
    const result = validateCheckout({
      ...valid,
      deliveryMethod: 'pickup',
      address: '',
      district: '',
    })
    expect(result).toMatchObject({ ok: true, data: { district: null, address: null } })
  })

  it('урт хязгаар', () => {
    const result = validateCheckout({ ...valid, name: 'а'.repeat(81), note: 'б'.repeat(501) })
    expect(result.ok ? null : Object.keys(result.errors).sort()).toEqual(['name', 'note'])
  })

  it('буруу хүргэлтийн төрөл', () => {
    const result = validateCheckout({ ...valid, deliveryMethod: 'drone' })
    expect(result.ok ? null : result.errors.deliveryMethod).toBeDefined()
  })

  it('string биш утгуудыг хоосон гэж үзнэ', () => {
    const result = validateCheckout({ ...valid, name: 123, phone: null })
    expect(result.ok ? null : Object.keys(result.errors).sort()).toEqual(['name', 'phone'])
  })
})
