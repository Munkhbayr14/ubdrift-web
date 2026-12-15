'use client'

import {
  Button,
  toast,
  useDocumentInfo,
  useForm,
  useFormFields,
  useFormProcessing,
} from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { ReviewStatus } from '@/lib/reviews/status'

import styles from './OrderActionsField.module.css'

const TITLES: Record<ReviewStatus, string> = {
  new: 'Шинэ сэтгэгдэл',
  published: 'Сайтад харагдаж байна',
  hidden: 'Нуусан, сайтад харагдахгүй',
}

/** Сэтгэгдлийг сайтад гаргах, нуух, устгах. Товч дарахад шууд хадгалагдана. */
export function ReviewActionsField() {
  const { id } = useDocumentInfo()
  const { submit, setModified } = useForm()
  const processing = useFormProcessing()
  const router = useRouter()
  const status = useFormFields(([fields]) => fields.status?.value as ReviewStatus | undefined)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  if (!status || !id) return null

  const disabled = processing || isDeleting
  const change = (to: ReviewStatus) => void submit({ overrides: { status: to } })

  const remove = async () => {
    setIsDeleting(true)
    const response = await fetch(`/api/testimonials/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    }).catch(() => null)
    if (!response?.ok) {
      setIsDeleting(false)
      toast.error('Устгаж чадсангүй. Дахин оролдоно уу.')
      return
    }
    setModified(false)
    toast.success('Сэтгэгдлийг устгалаа')
    router.push('/admin/collections/testimonials')
    router.refresh()
  }

  return (
    <div className={styles.actions}>
      <h2>{TITLES[status]}</h2>
      {status === 'published' ? null : (
        <Button size="large" margin={false} disabled={disabled} onClick={() => change('published')}>
          Сайтад гаргах
        </Button>
      )}
      {status === 'hidden' ? null : (
        <Button
          size="large"
          buttonStyle="secondary"
          margin={false}
          disabled={disabled}
          onClick={() => change('hidden')}
        >
          Нуух
        </Button>
      )}

      {isConfirming ? (
        <div className={styles.confirm} role="group" aria-label="Сэтгэгдэл устгах">
          <p>
            <strong>Бүрмөсөн устгах уу?</strong>
          </p>
          <p>
            Буцааж сэргээх боломжгүй.
            {status === 'hidden' ? null : ' Сайтаас түр авах бол "Нуух" дарна уу.'}
          </p>
          <Button
            buttonStyle="secondary"
            margin={false}
            disabled={disabled}
            onClick={() => void remove()}
          >
            Тийм, устгах
          </Button>
          <button type="button" className={styles.link} onClick={() => setIsConfirming(false)}>
            Устгахгүй, буцах
          </button>
        </div>
      ) : (
        <div className={styles.secondary}>
          <button
            type="button"
            className={`${styles.link} ${styles.danger}`}
            disabled={disabled}
            onClick={() => setIsConfirming(true)}
          >
            Устгах
          </button>
        </div>
      )}
    </div>
  )
}
