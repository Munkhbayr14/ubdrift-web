import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export type BadgeVariant = 'new' | 'sale' | 'soldout'

const variantClasses: Record<BadgeVariant, string> = {
  new: 'bg-accent text-accent-fg',
  sale: 'bg-sale text-sale-fg',
  soldout: 'border border-line-strong bg-surface-2 text-fg-muted',
}

const defaultLabels: Record<BadgeVariant, string> = {
  new: 'Шинэ',
  sale: 'Хямдрал',
  soldout: 'Дууссан',
}

type BadgeProps = {
  variant: BadgeVariant
  /** Өгөхгүй бол стандарт текст ("Шинэ", "Хямдрал", "Дууссан"). Жишээ: "-15%". */
  children?: ReactNode
  className?: string
}

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-sm px-2 text-xs font-bold tracking-wide uppercase',
        variantClasses[variant],
        className,
      )}
    >
      {children ?? defaultLabels[variant]}
    </span>
  )
}
