'use client'

import { cn } from '@/lib/cn'

import { MinusIcon, PlusIcon } from './icons'

type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  /** Нөөцийн тоо гэх мэт дээд хязгаар */
  max?: number
  size?: 'sm' | 'md'
  /** Screen reader-т зориулсан нэр, жишээ: "Toyota AE86 тоо ширхэг" */
  label?: string
  disabled?: boolean
  className?: string
}

const sizeClasses = {
  sm: { button: 'size-9 [&_svg]:size-4', value: 'w-8 text-sm' },
  md: { button: 'size-11 [&_svg]:size-5', value: 'w-10 text-base' },
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  size = 'md',
  label = 'Тоо ширхэг',
  disabled = false,
  className,
}: QuantityStepperProps) {
  const classes = sizeClasses[size]
  const canDecrease = !disabled && value > min
  const canIncrease = !disabled && (max === undefined || value < max)
  const buttonClass = cn(
    'flex items-center justify-center rounded-md text-fg transition-colors',
    'hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-40',
    classes.button,
  )

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center rounded-lg border border-line bg-surface p-0.5',
        className,
      )}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value - 1)}
        disabled={!canDecrease}
        aria-label="Нэгээр хасах"
      >
        <MinusIcon />
      </button>
      <output
        aria-live="polite"
        className={cn('text-center font-semibold tabular-nums', classes.value)}
      >
        {value}
      </output>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value + 1)}
        disabled={!canIncrease}
        aria-label="Нэгээр нэмэх"
      >
        <PlusIcon />
      </button>
    </div>
  )
}
