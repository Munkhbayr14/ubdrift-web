'use client'

import { useField, useRowLabel } from '@payloadcms/ui'
import { useEffect, useRef } from 'react'

import { HOME_SECTION_CLICK, HOME_SECTION_TYPES } from '@/lib/home-sections'

import styles from './HomeBuilder.module.css'
import { EyeIcon, EyeOffIcon } from './icons'

/** "Хэсгүүд" жагсаалтын мөр: хэсгийн нэр + харуулах/нуух товч. */
export function HomeSectionRowLabel() {
  const { data, path, rowNumber } = useRowLabel<{ type?: string; title?: string }>()
  const { value: isActive, setValue } = useField<boolean>({ path: `${path}.isActive` })
  const ref = useRef<HTMLSpanElement>(null)
  const type = data?.type

  // Баруун талын харагдац дээр хэсгийг дарахад энэ мөр нээгдэнэ
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      if (event.data?.type !== HOME_SECTION_CLICK || event.data.section !== type) return
      const row = ref.current?.closest('.collapsible')
      if (row?.classList.contains('collapsible--collapsed')) {
        row.querySelector<HTMLButtonElement>('.collapsible__toggle')?.click()
      }
      row?.scrollIntoView({ block: 'center' })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [type])

  const section = HOME_SECTION_TYPES.find((option) => option.value === type)
  const label = section?.label ?? `Хэсэг ${(rowNumber ?? 0) + 1}`

  return (
    <span ref={ref} className={styles.row} data-hidden={!isActive || undefined}>
      <span className={styles.name}>
        {label}
        {isActive ? null : <small>Сайтад нуусан</small>}
        {isActive && data?.title && data.title !== label ? <small>{data.title}</small> : null}
      </span>
      <button
        type="button"
        className={styles.eye}
        aria-pressed={Boolean(isActive)}
        aria-label={`${label}: сайтад харуулах`}
        title={isActive ? 'Сайтаас нуух' : 'Сайтад харуулах'}
        onClick={() => setValue(!isActive)}
      >
        {isActive ? <EyeIcon width="20" height="20" /> : <EyeOffIcon width="20" height="20" />}
      </button>
    </span>
  )
}
