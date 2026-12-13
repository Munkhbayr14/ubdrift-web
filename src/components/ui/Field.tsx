import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/** Input, Select, Textarea-ийн нийтлэг props */
export type FieldProps = {
  label: string
  /** Талбарын доорх тайлбар */
  hint?: string
  /** Алдааны мессеж; байвал талбар улаан хүрээтэй, aria-invalid болно */
  error?: string
  /** Label-ийг зөвхөн screen reader-т үлдээнэ */
  hideLabel?: boolean
}

/** Талбарын input хэсгийн class (бүх төрөлд ижил) */
export function fieldControlClasses(hasError: boolean): string {
  return cn(
    'w-full rounded-md border bg-surface px-4 text-base text-fg placeholder:text-fg-muted',
    'transition-[border-color,box-shadow] outline-none',
    'focus-visible:border-accent-ink focus-visible:ring-2 focus-visible:ring-accent-ink/30',
    'disabled:cursor-not-allowed disabled:opacity-50',
    hasError ? 'border-sale-ink' : 'border-line-strong hover:border-fg-muted',
  )
}

/** aria-describedby-д орох id-ууд */
export function fieldDescribedBy(id: string, { hint, error }: Pick<FieldProps, 'hint' | 'error'>) {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
}

type FieldWrapperProps = FieldProps & {
  id: string
  required?: boolean
  className?: string
  children: ReactNode
}

export function Field({
  id,
  label,
  hint,
  error,
  hideLabel,
  required,
  className,
  children,
}: FieldWrapperProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-semibold', hideLabel && 'sr-only')}>
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-sale-ink">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-sale-ink">
          {error}
        </p>
      ) : null}
    </div>
  )
}
