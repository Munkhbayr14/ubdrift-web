import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { SpinnerIcon } from './icons'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-fg hover:bg-primary-hover',
  secondary: 'border border-line-strong bg-surface-2 text-fg hover:border-fg-muted',
  ghost: 'text-fg hover:bg-surface-2',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 rounded-md px-3 text-sm [&_svg]:size-4',
  md: 'h-11 gap-2 rounded-md px-5 text-sm [&_svg]:size-5',
  lg: 'h-13 gap-2 rounded-lg px-7 text-base [&_svg]:size-5',
}

/** Товчны class-ууд. Link-ийг товч шиг харагдуулахад ч ашиглана. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}): string {
  return cn(
    'relative inline-flex shrink-0 select-none items-center justify-center font-semibold whitespace-nowrap',
    'transition-[background-color,border-color,color,scale] active:scale-[0.98]',
    'disabled:pointer-events-none',
    variantClasses[variant],
    sizeClasses[size],
    className,
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  /** true үед spinner харуулж, товчийг идэвхгүй болгоно (өргөн нь өөрчлөгдөхгүй). */
  loading?: boolean
}

export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      // loading үед бүдгэрүүлэхгүй: spinner тод харагдана
      className={buttonClasses({
        variant,
        size,
        className: cn(!loading && 'disabled:opacity-50', className),
      })}
      {...props}
    >
      {loading ? (
        <>
          <span className="invisible inline-flex items-center gap-[inherit]">{children}</span>
          <span className="absolute inset-0 flex items-center justify-center">
            <SpinnerIcon className="animate-spin" />
            <span className="sr-only">Түр хүлээнэ үү</span>
          </span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
