import { useId, type TextareaHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { Field, fieldControlClasses, fieldDescribedBy, type FieldProps } from './Field'

type TextareaProps = FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>

export function Textarea({
  label,
  hint,
  error,
  hideLabel,
  id,
  className,
  rows = 4,
  ...props
}: TextareaProps) {
  const autoId = useId()
  const textareaId = id ?? autoId

  return (
    <Field
      id={textareaId}
      label={label}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      required={props.required}
      className={className}
    >
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(textareaId, { hint, error })}
        className={cn(fieldControlClasses(Boolean(error)), 'min-h-28 resize-y py-3')}
        {...props}
      />
    </Field>
  )
}
