import Image from 'next/image'
import Link from 'next/link'

import { StarIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import type { StoreTestimonial } from '@/lib/testimonials'

type TestimonialCardProps = {
  testimonial: StoreTestimonial
  /** Нүүр хуудсанд аль машины тухай болохыг холбоосоор харуулна */
  showProduct?: boolean
  className?: string
}

export function TestimonialCard({ testimonial, showProduct, className }: TestimonialCardProps) {
  const { name, text, rating, avatar, product } = testimonial

  return (
    <figure
      className={cn(
        'flex w-full flex-col gap-4 rounded-lg border border-line bg-surface p-5 max-sm:text-center',
        className,
      )}
    >
      <p
        role="img"
        className="flex gap-0.5 text-accent-ink max-sm:justify-center"
        aria-label={`5-аас ${rating} од`}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className={cn('size-5 sm:size-4', i >= rating && 'text-line')} />
        ))}
      </p>
      <blockquote className="flex-1 wrap-anywhere text-pretty whitespace-pre-line max-sm:text-lg">
        {text}
      </blockquote>
      <figcaption className="flex items-center gap-3 max-sm:justify-center max-sm:border-t max-sm:border-line max-sm:pt-4">
        {avatar ? (
          <Image
            src={avatar.url}
            alt=""
            width={avatar.width}
            height={avatar.height}
            sizes="2.5rem"
            className="size-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 font-display text-sm font-semibold"
          >
            {name.trim().charAt(0)}
          </span>
        )}
        <span className="min-w-0 text-left text-sm">
          <span className="block font-semibold">{name}</span>
          {showProduct && product ? (
            <Link
              href={`/cars/${product.slug}`}
              className="block truncate text-fg-muted underline-offset-4 transition-colors hover:text-fg hover:underline"
            >
              {product.title}
            </Link>
          ) : null}
        </span>
      </figcaption>
    </figure>
  )
}
