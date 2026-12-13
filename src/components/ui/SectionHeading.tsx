import Link from 'next/link'

import { cn } from '@/lib/cn'

import { ArrowRightIcon } from './icons'

type SectionHeadingProps = {
  title: string
  /** Гарчгийн дээрх жижиг шошго */
  eyebrow?: string
  description?: string
  /** Баруун талын "Бүгдийг үзэх" холбоос */
  action?: { label: string; href: string }
  id?: string
  className?: string
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  action,
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-2 text-xs font-bold tracking-[0.2em] text-accent-ink uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2 id={id} className="font-display text-heading font-semibold text-balance">
          {title}
        </h2>
        {description ? <p className="mt-3 text-fg-muted text-pretty">{description}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-fg transition-colors hover:text-accent-ink"
        >
          {action.label}
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  )
}
