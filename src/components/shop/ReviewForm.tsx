'use client'

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'

import { submitReview } from '@/app/(frontend)/cars/[slug]/actions'
import { Button } from '@/components/ui/Button'
import { StarIcon } from '@/components/ui/icons'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/cn'
import { REVIEW_LIMITS, validateReview, type ReviewErrors } from '@/lib/reviews/schema'

const STARS = [1, 2, 3, 4, 5]

type ReviewFormProps = { productId: number }

/** Од өгч, сэтгэгдэл бичих форм. Илгээсэн сэтгэгдэл admin зөвшөөрсний дараа сайтад гарна. */
export function ReviewForm({ productId }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [errors, setErrors] = useState<ReviewErrors>({})
  const [message, setMessage] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [submitting, startSubmit] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const thanksRef = useRef<HTMLDivElement>(null)

  // Эхний алдаатай талбар руу очно
  useEffect(() => {
    if (Object.keys(errors).length === 0) return
    formRef.current
      ?.querySelector<HTMLElement>(
        'fieldset[aria-invalid="true"] input, [aria-invalid="true"]:not(fieldset)',
      )
      ?.focus()
  }, [errors])

  // Форм хураагдахад хуудас гүйдэг тул талархлыг дэлгэцийн голд харуулна
  useEffect(() => {
    if (!sent) return
    thanksRef.current?.focus({ preventScroll: true })
    thanksRef.current?.scrollIntoView({ block: 'center' })
  }, [sent])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage(null)

    const form = new FormData(event.currentTarget)
    const review = { name: String(form.get('name')), text: String(form.get('text')), rating }
    const checked = validateReview(review)
    setErrors(checked.ok ? {} : checked.errors)
    if (!checked.ok) return

    startSubmit(async () => {
      try {
        const website = String(form.get('website') ?? '')
        const result = await submitReview({ ...review, productId, website })
        if (result.ok) setSent(true)
        else if ('errors' in result) setErrors(result.errors)
        else setMessage(result.message)
      } catch {
        setMessage('Сүлжээний алдаа гарлаа. Холболтоо шалгаад дахин оролдоно уу.')
      }
    })
  }

  if (sent) {
    return (
      <div
        ref={thanksRef}
        tabIndex={-1}
        role="status"
        className="rounded-xl border border-line bg-surface p-5 outline-none sm:p-6"
      >
        <p className="font-display text-base font-semibold">Баярлалаа!</p>
        <p className="mt-2 text-fg-muted">Таны сэтгэгдлийг шалгаад сайтад гаргана.</p>
      </div>
    )
  }

  const shown = hovered || rating

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-labelledby="review-form-heading"
      className="flex flex-col gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <h3 id="review-form-heading" className="font-display text-base font-semibold">
        Сэтгэгдэл бичих
      </h3>

      <fieldset
        aria-invalid={errors.rating ? true : undefined}
        aria-describedby={errors.rating ? 'review-rating-error' : undefined}
      >
        <legend className="text-sm font-semibold">
          Хэдэн од өгөх вэ?
          <span aria-hidden="true" className="ml-0.5 text-sale-ink">
            *
          </span>
        </legend>
        <div className="mt-1 flex items-center gap-3">
          <div className="-ml-1.5 flex" onMouseLeave={() => setHovered(0)}>
            {STARS.map((star) => (
              <label
                key={star}
                className="flex size-11 cursor-pointer items-center justify-center rounded-md has-focus-visible:ring-2 has-focus-visible:ring-accent-ink"
                onMouseEnter={() => setHovered(star)}
              >
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  onChange={() => {
                    setRating(star)
                    setErrors((prev) => ({ ...prev, rating: undefined }))
                  }}
                  className="sr-only"
                />
                <StarIcon
                  // Сонгоогүй од хөндий
                  {...(star <= shown ? {} : { fill: 'none', strokeWidth: 1.5 })}
                  className={cn(
                    'size-8 transition-colors',
                    star <= shown ? 'text-accent-ink' : 'text-fg-muted',
                  )}
                />
                <span className="sr-only">{star} од</span>
              </label>
            ))}
          </div>
          {shown > 0 ? (
            <span aria-hidden="true" className="text-sm font-semibold text-fg-muted tabular-nums">
              {shown}/5
            </span>
          ) : null}
        </div>
        {errors.rating ? (
          <p id="review-rating-error" className="mt-1.5 text-sm font-medium text-sale-ink">
            {errors.rating}
          </p>
        ) : null}
      </fieldset>

      <Input
        label="Нэр"
        name="name"
        autoComplete="given-name"
        required
        maxLength={REVIEW_LIMITS.name}
        error={errors.name}
      />
      <Textarea
        label="Сэтгэгдэл"
        name="text"
        required
        maxLength={REVIEW_LIMITS.text}
        placeholder="Чанар, хурд, хүргэлт ямар байсан бэ?"
        error={errors.text}
      />

      {/* Спамын урхи: хүнд харагдахгүй, автомат программ бөглөдөг */}
      <div className="hidden" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {message ? (
        <p role="alert" className="text-sm font-medium text-sale-ink">
          {message}
        </p>
      ) : null}
      <Button type="submit" size="lg" loading={submitting}>
        Илгээх
      </Button>
    </form>
  )
}
