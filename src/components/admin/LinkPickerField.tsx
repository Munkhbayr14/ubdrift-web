'use client'

import {
  FieldDescription,
  FieldError,
  fieldBaseClass,
  FieldLabel,
  ReactSelect,
  useField,
  withCondition,
} from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import { useEffect, useState } from 'react'

import { NAV_LINKS } from '@/components/layout/nav'

import styles from './LinkPickerField.module.css'

type LinkOption = { label: string; value: string }
type LinkGroup = { label: string; options: LinkOption[] }

const PAGES: LinkGroup = {
  label: 'Хуудас',
  options: [
    { label: 'Нүүр хуудас', value: '/' },
    ...NAV_LINKS.map(({ label, href }) => ({ label, value: href })),
  ],
}

const OTHER: LinkOption = { label: 'Өөр хаяг бичих…', value: 'other' }

async function fetchDocs(query: string): Promise<Record<string, string>[]> {
  const response = await fetch(`/api/${query}&depth=0&pagination=false`, { credentials: 'include' })
  if (!response.ok) return []
  const { docs } = (await response.json()) as { docs: Record<string, string>[] }
  return docs
}

/** Сайтад нээгдэх ангилал, машинууд. Нуусан машин руу холбовол зочин 404 харна. */
async function fetchGroups(): Promise<LinkGroup[]> {
  const [categories, products] = await Promise.all([
    fetchDocs('categories?select[name]=true&select[slug]=true&sort=order'),
    fetchDocs(
      'products?select[title]=true&select[slug]=true&sort=title&where[status][equals]=published',
    ),
  ])
  return [
    {
      label: 'Ангилал',
      options: categories.map(({ name, slug }) => ({
        label: name,
        value: `/cars?category=${slug}`,
      })),
    },
    {
      label: 'Машин',
      options: products.map(({ title, slug }) => ({ label: title, value: `/cars/${slug}` })),
    },
  ].filter((group) => group.options.length > 0)
}

/** Холбоосыг нэрээр нь сонгоно; DB-д хаяг нь (/cars/…) текстээр хадгалагдана. */
function LinkPickerFieldComponent({ field, path: pathFromProps, readOnly }: TextFieldClientProps) {
  const { disabled, path, setValue, showError, value } = useField<string | null>({
    potentiallyStalePath: pathFromProps,
  })
  const [groups, setGroups] = useState<LinkGroup[] | null>(null)
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    let isCurrent = true
    fetchGroups()
      .catch(() => [])
      .then((loaded) => isCurrent && setGroups(loaded))
    return () => {
      isCurrent = false
    }
  }, [])

  const options = [PAGES, ...(groups ?? [])]
  const match = options.flatMap((group) => group.options).find((option) => option.value === value)
  // Жагсаалтад байхгүй хаяг (https://…, устгасан машин) бичих талбарт хэвээр харагдана
  const isOther = isTyping || Boolean(value && groups && !match)
  const selected = isOther ? OTHER : (match ?? (value ? { label: value, value } : undefined))
  const inputId = `field-${path.replace(/\./g, '__')}`
  const isLocked = readOnly || disabled

  return (
    <div
      className={[fieldBaseClass, 'select', showError && 'error', isLocked && 'read-only']
        .filter(Boolean)
        .join(' ')}
    >
      <FieldLabel htmlFor={inputId} label={field.label} path={path} required={field.required} />
      <div className={`${fieldBaseClass}__wrap`}>
        <FieldError path={path} showError={showError} />
        <ReactSelect
          inputId={inputId}
          disabled={isLocked}
          isClearable
          isLoading={!groups}
          options={[...options, { label: 'Бусад', options: [OTHER] }]}
          placeholder="Сонгоно уу"
          showError={showError}
          value={selected}
          onChange={(next) => {
            const option = next as LinkOption | null
            setIsTyping(option?.value === OTHER.value)
            setValue(option && option.value !== OTHER.value ? option.value : null)
          }}
        />
        {isOther ? (
          <div className={`${fieldBaseClass} text ${styles.address}`}>
            <input
              type="text"
              aria-label={`${String(field.label)}: хаяг`}
              autoFocus={isTyping}
              disabled={isLocked}
              placeholder="https://facebook.com/ubdrift"
              value={value ?? ''}
              onChange={({ target }) => {
                setIsTyping(true)
                setValue(target.value)
              }}
            />
          </div>
        ) : null}
        <FieldDescription description={field.admin?.description} path={path} />
      </div>
    </div>
  )
}

export const LinkPickerField = withCondition(LinkPickerFieldComponent)
