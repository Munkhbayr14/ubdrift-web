'use client'

import {
  FieldDescription,
  FieldError,
  fieldBaseClass,
  FieldLabel,
  useField,
  withCondition,
} from '@payloadcms/ui'
import type { NumberFieldClientProps } from 'payload'
import { useLayoutEffect, useRef, type ChangeEvent } from 'react'

import { caretAfterDigits, countDigits, parseMoneyInput } from '@/lib/money-input'
import { formatAmount } from '@/lib/format'

/** Мөнгө бичих талбар: 1599999 → "1,599,999". DB-д бүхэл тоогоор хадгална. */
function MoneyFieldComponent({ field, path: pathFromProps, readOnly }: NumberFieldClientProps) {
  const { disabled, path, setValue, showError, value } = useField<number | null>({
    potentiallyStalePath: pathFromProps,
  })
  const inputRef = useRef<HTMLInputElement>(null)
  /** Курсорын өмнөх цифрийн тоо: таслал нэмэгдэхэд курсор байрандаа үлдэнэ */
  const digitsBeforeCaret = useRef<number | null>(null)
  const text = typeof value === 'number' ? formatAmount(value) : ''

  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || digitsBeforeCaret.current === null) return
    const caret = caretAfterDigits(text, digitsBeforeCaret.current)
    input.setSelectionRange(caret, caret)
    digitsBeforeCaret.current = null
  }, [text])

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const next = parseMoneyInput(target.value)
    const nextText = next === null ? '' : formatAmount(next)
    const digits = countDigits(target.value.slice(0, target.selectionStart ?? undefined))
    if (nextText === text) {
      // Зөвхөн таслал устгасан эсвэл үсэг бичсэн: утга хэвээр тул React дахин зурахгүй
      const caret = caretAfterDigits(text, digits)
      target.value = text
      target.setSelectionRange(caret, caret)
      return
    }
    digitsBeforeCaret.current = digits
    setValue(next)
  }

  return (
    <div
      className={[
        fieldBaseClass,
        'number',
        field.admin?.className,
        showError && 'error',
        (readOnly || disabled) && 'read-only',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className={`${fieldBaseClass}__wrap`}>
        <FieldError path={path} showError={showError} />
        <input
          ref={inputRef}
          id={`field-${path.replace(/\./g, '__')}`}
          name={path}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={readOnly || disabled}
          value={text}
          onChange={handleChange}
        />
        <FieldDescription description={field.admin?.description} path={path} />
      </div>
    </div>
  )
}

export const MoneyField = withCondition(MoneyFieldComponent)
