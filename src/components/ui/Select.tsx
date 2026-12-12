import { useId, type SelectHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { Field, fieldControlClasses, fieldDescribedBy, type FieldProps } from './Field'
import { ChevronDownIcon } from './icons'

type SelectProps = FieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    options: ReadonlyArray<{ label: string; value: string }>
    /** Сонголт хийгээгүй үеийн текст ("Сонгоно уу") */
    placeholder?: string
  }

/** Native <select>: гар утсан дээр системийн сонгогч нээгдэнэ. */
export function Select({
  label,
  hint,
  error,
  hideLabel,
  id,
  className,
  options,
  placeholder,
  ...props
}: SelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <Field
      id={selectId}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      required={props.required}
      className={className}
    >
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={fieldDescribedBy(selectId, { hint, error })}
          className={cn(fieldControlClasses(Boolean(error)), 'h-12 appearance-none pr-11')}
          {...props}
        >
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-fg-muted" />
      </div>
    </Field>
  )
}
