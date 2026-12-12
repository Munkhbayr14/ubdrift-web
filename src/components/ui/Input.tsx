import { useId, type InputHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { Field, fieldControlClasses, fieldDescribedBy, type FieldProps } from './Field'

type InputProps = FieldProps & InputHTMLAttributes<HTMLInputElement>

export function Input({ label, hint, error, hideLabel, id, className, ...props }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <Field
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      required={props.required}
      className={className}
    >
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(inputId, { hint, error })}
        className={cn(fieldControlClasses(Boolean(error)), 'h-12')}
        {...props}
      />
    </Field>
  )
}
