import { UB_DISTRICTS, type UbDistrict } from '../districts'
import { isValidPhone, normalizePhone } from '../phone'
import { DELIVERY_METHODS, type DeliveryMethod } from '../pricing'

/*
 * Checkout формын validation. Клиент (формын алдаа) болон сервер (createOrder) ЯГ ИЖИЛ
 * функцийг ашиглана. Клиентийн шалгалтыг тойрсон ч сервер дахин шалгана.
 */

export const CHECKOUT_LIMITS = { name: 80, email: 254, address: 500, note: 500 } as const

export type CheckoutData = {
  name: string
  /** 8 оронтой, зай/зураасгүй */
  phone: string
  /** Төлбөр амжилттай болоход баталгаажуулалт очих хаяг */
  email: string
  deliveryMethod: DeliveryMethod
  /** Зөвхөн УБ хүргэлтэд, бусад үед null */
  district: UbDistrict | null
  /** Очиж авах үед null */
  address: string | null
  note: string | null
}

/** Энгийн шалгалт: хаяг үнэхээр байгаа эсэхийг зөвхөн имэйл хүргэгдэж байж мэднэ */
const EMAIL_PATTERN = /^[^\s@<>(),;:"\\[\]]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i

export type CheckoutField = keyof CheckoutData
export type CheckoutErrors = Partial<Record<CheckoutField, string>>

export type CheckoutValidation =
  { ok: true; data: CheckoutData } | { ok: false; errors: CheckoutErrors }

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function isDeliveryMethod(value: string): value is DeliveryMethod {
  return DELIVERY_METHODS.some((method) => method.value === value)
}

function isDistrict(value: string): value is UbDistrict {
  return UB_DISTRICTS.some((district) => district.value === value)
}

export function validateCheckout(input: unknown): CheckoutValidation {
  const raw = (input ?? {}) as Record<string, unknown>
  const errors: CheckoutErrors = {}

  const name = text(raw.name)
  if (!name) errors.name = 'Нэрээ оруулна уу'
  else if (name.length > CHECKOUT_LIMITS.name) {
    errors.name = `Нэр ${CHECKOUT_LIMITS.name} тэмдэгтээс ихгүй байна`
  }

  const phone = normalizePhone(text(raw.phone))
  if (!phone) errors.phone = 'Утасны дугаараа оруулна уу'
  else if (!isValidPhone(phone)) errors.phone = '8 оронтой утасны дугаар оруулна уу'

  const email = text(raw.email).toLowerCase()
  if (!email) errors.email = 'Имэйл хаягаа оруулна уу'
  else if (email.length > CHECKOUT_LIMITS.email || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Имэйл хаягаа шалгана уу. Жишээ: bat@gmail.com'
  }

  const method = text(raw.deliveryMethod)
  const deliveryMethod = isDeliveryMethod(method) ? method : null
  if (!deliveryMethod) errors.deliveryMethod = 'Хүргэлтийн төрлөө сонгоно уу'

  const districtValue = text(raw.district)
  let district: UbDistrict | null = null
  if (deliveryMethod === 'ub_delivery') {
    if (isDistrict(districtValue)) district = districtValue
    else errors.district = 'Дүүргээ сонгоно уу'
  }

  const addressValue = text(raw.address)
  let address: string | null = null
  if (deliveryMethod === 'ub_delivery' || deliveryMethod === 'countryside') {
    if (!addressValue) {
      errors.address =
        deliveryMethod === 'countryside'
          ? 'Аймаг, сум, хаягаа оруулна уу'
          : 'Хүргэх хаягаа дэлгэрэнгүй оруулна уу'
    } else if (addressValue.length > CHECKOUT_LIMITS.address) {
      errors.address = `Хаяг ${CHECKOUT_LIMITS.address} тэмдэгтээс ихгүй байна`
    } else {
      address = addressValue
    }
  }

  const noteValue = text(raw.note)
  if (noteValue.length > CHECKOUT_LIMITS.note) {
    errors.note = `Тэмдэглэл ${CHECKOUT_LIMITS.note} тэмдэгтээс ихгүй байна`
  }

  if (Object.keys(errors).length > 0 || !deliveryMethod) return { ok: false, errors }

  return {
    ok: true,
    data: { name, phone, email, deliveryMethod, district, address, note: noteValue || null },
  }
}
