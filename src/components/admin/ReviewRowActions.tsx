'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import type { DefaultCellComponentProps } from 'payload'
import { useEffect, useRef, useState, useTransition } from 'react'

import type { ReviewStatus } from '@/lib/reviews/status'

import styles from './ReviewRowActions.module.css'

type TargetStatus = Exclude<ReviewStatus, 'new'>

const DONE: Record<TargetStatus, string> = {
  published: 'Сайтад гаргалаа',
  hidden: 'Сайтаас нуулаа',
}

/** Сэтгэгдлийн жагсаалтын мөр бүрт: нээлгүйгээр сайтад гаргах, нуух, устгах */
export function ReviewRowActions({ rowData }: DefaultCellComponentProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [isRefreshing, startRefresh] = useTransition()
  const [isConfirming, setIsConfirming] = useState(false)
  const groupRef = useRef<HTMLDivElement>(null)
  const wasConfirming = useRef(isConfirming)

  // "Устгах" ба "Үгүй" хооронд шилжихэд гарын фокус алдагдахгүй
  useEffect(() => {
    if (wasConfirming.current === isConfirming) return
    wasConfirming.current = isConfirming
    groupRef.current?.querySelector<HTMLButtonElement>('[data-autofocus]')?.focus()
  }, [isConfirming])

  const id = rowData?.id as number | string | undefined
  const status = rowData?.status as ReviewStatus | undefined
  if (!id || !status) return null

  const disabled = isSaving || isRefreshing
  const label = `${String(rowData.name ?? '')}-ийн сэтгэгдэл`

  const send = async (init: RequestInit, done: string) => {
    setIsSaving(true)
    const response = await fetch(`/api/testimonials/${id}`, {
      credentials: 'include',
      ...init,
    }).catch(() => null)
    setIsSaving(false)
    if (!response?.ok) {
      toast.error('Хадгалж чадсангүй. Дахин оролдоно уу.')
      return
    }
    setIsConfirming(false)
    toast.success(done)
    startRefresh(() => router.refresh())
  }

  const changeStatus = (to: TargetStatus) =>
    void send(
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: to }),
      },
      DONE[to],
    )

  if (isConfirming) {
    return (
      <div ref={groupRef} className={styles.confirm} role="group" aria-label={label}>
        <span className={styles.question}>Бүрмөсөн устгах уу?</span>
        <div className={styles.row}>
          <button
            type="button"
            className={`${styles.button} ${styles.danger}`}
            disabled={disabled}
            onClick={() => void send({ method: 'DELETE' }, 'Сэтгэгдлийг устгалаа')}
          >
            Тийм, устгах
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.neutral}`}
            disabled={disabled}
            data-autofocus
            onClick={() => setIsConfirming(false)}
          >
            Үгүй
          </button>
        </div>
      </div>
    )
  }

  return (
    <div ref={groupRef} className={styles.row} role="group" aria-label={label}>
      {status === 'published' ? (
        <button
          type="button"
          className={`${styles.button} ${styles.neutral}`}
          disabled={disabled}
          onClick={() => changeStatus('hidden')}
        >
          Нуух
        </button>
      ) : (
        <button
          type="button"
          className={`${styles.button} ${styles.publish}`}
          disabled={disabled}
          onClick={() => changeStatus('published')}
        >
          Сайтад гаргах
        </button>
      )}
      <button
        type="button"
        className={`${styles.button} ${styles.danger}`}
        disabled={disabled}
        data-autofocus
        onClick={() => setIsConfirming(true)}
      >
        Устгах
      </button>
    </div>
  )
}
