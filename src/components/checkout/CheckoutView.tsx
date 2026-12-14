'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'

import { placeOrder } from '@/app/(frontend)/checkout/actions'
import { Button, buttonClasses } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { BagIcon, MapPinIcon } from '@/components/ui/icons'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { useCart } from '@/lib/cart/context'
import { rememberPendingOrder } from '@/lib/checkout/pending-order'
import {
  CHECKOUT_LIMITS,
  validateCheckout,
  type CheckoutErrors,
  type CheckoutField,
} from '@/lib/checkout/schema'
import { UB_DISTRICTS } from '@/lib/districts'
import { formatMoney } from '@/lib/format'
import {
  calculateOrderTotal,
  resolveDeliveryFee,
  type DeliveryMethod,
  type DeliverySettings,
} from '@/lib/pricing'

import { DeliveryMethodPicker } from './DeliveryMethodPicker'
import { OrderSummary } from './OrderSummary'

type FormState = {
  name: string
  phone: string
  email: string
  deliveryMethod: DeliveryMethod | ''
  district: string
  address: string
  note: string
}

const EMPTY_FORM: FormState = {
  name: '',
  phone: '',
  email: '',
  deliveryMethod: 'ub_delivery',
  district: '',
  address: '',
  note: '',
}

const cardClasses = 'rounded-lg border border-line bg-surface p-5 sm:p-6'

type CheckoutViewProps = {
  delivery: DeliverySettings
  /** Очиж авах хаяг (SiteSettings) */
  pickupAddress: string | null
}

export function CheckoutView({ delivery: deliverySettings, pickupAddress }: CheckoutViewProps) {
  const router = useRouter()
  const { items, hydrated, quote, quoteFresh, quoteStatus, refreshQuote, watchQuote } = useCart()
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<CheckoutErrors>({})
  const [message, setMessage] = useState<string | null>(null)
  const [submitting, startSubmit] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => watchQuote(), [watchQuote])

  // Сервер, клиентийн validation-ий дараа эхний алдаатай талбар руу очно
  useEffect(() => {
    if (Object.keys(errors).length === 0) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-lg" />

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<BagIcon />}
        title="Сагс хоосон байна"
        description="Захиалга хийхийн тулд эхлээд машинаа сонгоно уу."
        action={
          <Link href="/cars" className={buttonClasses()}>
            Машинууд үзэх
          </Link>
        }
      />
    )
  }

  const subtotal = quote?.subtotal ?? 0
  const deliveryFee = form.deliveryMethod
    ? resolveDeliveryFee(deliverySettings, form.deliveryMethod, form.district || null, subtotal)
    : null
  const isDistrictUnserved =
    form.deliveryMethod === 'ub_delivery' && form.district !== '' && deliveryFee === null
  const total = calculateOrderTotal(subtotal, deliveryFee?.fee ?? 0)

  const update = (field: CheckoutField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setMessage(null)

    const checked = validateCheckout(form)
    if (!checked.ok) {
      setErrors(checked.errors)
      return
    }
    setErrors({})
    if (isDistrictUnserved || !quoteFresh) return

    startSubmit(async () => {
      try {
        const result = await placeOrder({ customer: form, items, expectedTotal: total })
        if (result.ok) {
          rememberPendingOrder(result.orderNumber)
          router.push(`/checkout/pay/${result.orderNumber}`)
          return
        }
        switch (result.kind) {
          case 'invalid':
            setErrors(result.errors)
            break
          case 'total_changed':
            setMessage(
              `Үнэ эсвэл хүргэлтийн төлбөр өөрчлөгдсөн байна. Шинэ дүн: ${formatMoney(result.total)}. Шалгаад дахин дарна уу.`,
            )
            refreshQuote()
            router.refresh()
            break
          case 'cart':
            setMessage(result.message)
            refreshQuote()
            break
          case 'error':
            setMessage(result.message)
        }
      } catch {
        setMessage('Сүлжээний алдаа гарлаа. Холболтоо шалгаад дахин оролдоно уу.')
      }
    })
  }

  const canPay = quoteFresh && quote !== null && quote.itemCount > 0

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10"
    >
      <div className="flex flex-col gap-6">
        <section aria-labelledby="contact-heading" className={cardClasses}>
          <h2 id="contact-heading" className="mb-5 font-display text-base font-semibold">
            Захиалагч
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Нэр"
              name="name"
              autoComplete="name"
              required
              maxLength={CHECKOUT_LIMITS.name}
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              error={errors.name}
            />
            <Input
              label="Утас"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              maxLength={12}
              placeholder="9911 2233"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              error={errors.phone}
            />
            <Input
              label="Имэйл"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={CHECKOUT_LIMITS.email}
              className="sm:col-span-2"
              placeholder="bat@gmail.com"
              hint="Төлбөр төлөгдмөгц баталгаажуулалт энэ хаяг руу очно."
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              error={errors.email}
            />
          </div>
        </section>

        <section aria-labelledby="delivery-heading" className={cardClasses}>
          <h2 id="delivery-heading" className="mb-5 font-display text-base font-semibold">
            Хүргэлт
          </h2>
          <div className="flex flex-col gap-5">
            <DeliveryMethodPicker
              value={form.deliveryMethod}
              onChange={(method) => update('deliveryMethod', method)}
              settings={deliverySettings}
              district={form.district}
              subtotal={subtotal}
              error={errors.deliveryMethod}
            />

            {form.deliveryMethod === 'ub_delivery' ? (
              <Select
                label="Дүүрэг"
                name="district"
                required
                placeholder="Сонгоно уу"
                options={UB_DISTRICTS}
                value={form.district}
                onChange={(event) => update('district', event.target.value)}
                error={
                  isDistrictUnserved
                    ? 'Энэ дүүрэгт одоогоор хүргэлт хийхгүй байна'
                    : errors.district
                }
              />
            ) : null}

            {form.deliveryMethod === 'pickup' ? (
              <p className="flex gap-3 rounded-md bg-surface-2 p-4 text-sm">
                <MapPinIcon className="size-5 shrink-0 text-accent-ink" />
                <span className="whitespace-pre-line">
                  {pickupAddress ?? 'Очиж авах хаягийг төлбөр төлсний дараа утсаар мэдэгдэнэ.'}
                </span>
              </p>
            ) : (
              <Textarea
                label={form.deliveryMethod === 'countryside' ? 'Аймаг, сум, хаяг' : 'Хаяг'}
                name="address"
                required
                autoComplete="street-address"
                maxLength={CHECKOUT_LIMITS.address}
                rows={3}
                placeholder={
                  form.deliveryMethod === 'countryside'
                    ? 'Жишээ: Дархан-Уул, Дархан сум, унааны мэдээлэл'
                    : 'Хороо, байр, орц, тоот'
                }
                value={form.address}
                onChange={(event) => update('address', event.target.value)}
                error={errors.address}
              />
            )}

            <Textarea
              label="Тэмдэглэл (заавал биш)"
              name="note"
              maxLength={CHECKOUT_LIMITS.note}
              rows={2}
              placeholder="Хүргэх цаг, орцны код гэх мэт"
              value={form.note}
              onChange={(event) => update('note', event.target.value)}
              error={errors.note}
            />
          </div>
        </section>
      </div>

      <aside aria-labelledby="summary-heading" className="lg:sticky lg:top-24 lg:self-start">
        <div className={cardClasses}>
          <h2 id="summary-heading" className="mb-5 font-display text-base font-semibold">
            Таны захиалга
          </h2>
          {quoteStatus === 'error' ? (
            <div className="flex flex-col gap-3 text-sm">
              <p role="alert" className="font-medium text-sale-ink">
                Үнийн мэдээллийг ачаалж чадсангүй.
              </p>
              <Button variant="secondary" onClick={refreshQuote}>
                Дахин оролдох
              </Button>
            </div>
          ) : (
            <OrderSummary delivery={deliveryFee} />
          )}

          {message ? (
            <p role="alert" className="mt-5 text-sm font-medium text-sale-ink">
              {message}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={!canPay}
            loading={submitting}
            className="mt-5 w-full"
          >
            QPay-ээр төлөх
          </Button>
          <p className="mt-3 text-center text-xs text-fg-muted">
            Дараагийн алхамд QR код болон банкны аппууд гарна.
          </p>
        </div>
      </aside>
    </form>
  )
}
