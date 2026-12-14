'use client'

import { Button, useForm, useFormFields, useFormProcessing } from '@payloadcms/ui'
import { useState } from 'react'

import { CheckIcon } from '@/components/ui/icons'
import {
  nextOrderStep,
  orderStatusLabel,
  previousOrderStatus,
  type OrderStatus,
} from '@/lib/orders/status'
import type { Order } from '@/payload-types'

import styles from './OrderActionsField.module.css'

function stepLabel(step: OrderStatus, done: boolean, isPickup: boolean): string {
  if (step === 'pending_payment' && done) return 'Захиалга ирсэн'
  if (step === 'delivered' && isPickup) return 'Авсан'
  return orderStatusLabel(step)
}

/**
 * Захиалгын явц ба дараагийн алхам. Товч дарахад төлөв шууд хадгалагдана.
 * Дүрэм, үлдэгдэл, имэйл нь серверт: hooks/orderStatusChange.ts.
 */
export function OrderActionsField() {
  const { submit } = useForm()
  const processing = useFormProcessing()
  const status = useFormFields(([fields]) => fields.status?.value as OrderStatus | undefined)
  const isPaid = useFormFields(([fields]) => Boolean(fields.paidAt?.value))
  const isPickup = useFormFields(([fields]) => fields.deliveryMethod?.value === 'pickup')
  const [isCancelling, setIsCancelling] = useState(false)
  if (!status) return null

  const change = (to: OrderStatus, restock?: Order['restock']) => {
    setIsCancelling(false)
    void submit({ overrides: restock ? { status: to, restock } : { status: to } })
  }

  if (status === 'cancelled') {
    return (
      <div className={styles.actions}>
        <h2>Захиалга цуцлагдсан</h2>
        <p>Цуцалсан захиалгыг сэргээх боломжгүй.</p>
      </div>
    )
  }

  const steps: OrderStatus[] = isPickup
    ? ['pending_payment', 'paid', 'preparing', 'delivered']
    : ['pending_payment', 'paid', 'preparing', 'shipped', 'delivered']
  const current = steps.indexOf(status)
  const next = nextOrderStep(status, isPickup)
  const previous = previousOrderStatus(status, isPickup)

  return (
    <div className={styles.actions}>
      <h2>{next ? next.task : 'Захиалга дууссан'}</h2>
      <ol className={styles.steps}>
        {steps.map((step, index) => {
          const done = index < current || (index === current && status !== 'pending_payment')
          return (
            <li
              key={step}
              aria-current={index === current ? 'step' : undefined}
              className={done ? styles.done : undefined}
            >
              <span className={styles.marker}>
                {done ? <CheckIcon width="14" height="14" strokeWidth={3} /> : null}
              </span>
              {stepLabel(step, done, isPickup)}
            </li>
          )
        })}
      </ol>

      {next ? (
        <>
          <Button size="large" margin={false} disabled={processing} onClick={() => change(next.to)}>
            {next.action}
          </Button>
          {status === 'pending_payment' ? (
            <p>
              QPay төлбөр өөрөө бүртгэгдэнэ. Энэ товчийг зөвхөн бэлэн эсвэл дансаар мөнгөө авсан үед
              дарна.
            </p>
          ) : null}
        </>
      ) : null}

      {isCancelling ? (
        <div className={styles.confirm} role="group" aria-label="Захиалга цуцлах">
          <p>
            <strong>{isPaid ? 'Барааг дахин зарах уу?' : 'Захиалгыг цуцлах уу?'}</strong>
          </p>
          <p>
            {isPaid
              ? 'Захиалагчийн мөнгө автоматаар буцахгүй. QPay эсвэл банкаараа өөрөө буцаана.'
              : 'Цуцалсан захиалгыг сэргээх боломжгүй.'}
          </p>
          {isPaid ? (
            <>
              <Button
                buttonStyle="secondary"
                margin={false}
                disabled={processing}
                onClick={() => change('cancelled', 'yes')}
              >
                Цуцлаад барааг үлдэгдэлд нэмэх
              </Button>
              <Button
                buttonStyle="secondary"
                margin={false}
                disabled={processing}
                onClick={() => change('cancelled', 'no')}
              >
                Цуцлах, үлдэгдлийг өөрчлөхгүй
              </Button>
            </>
          ) : (
            <Button
              buttonStyle="secondary"
              margin={false}
              disabled={processing}
              onClick={() => change('cancelled')}
            >
              Тийм, цуцлах
            </Button>
          )}
          <button type="button" className={styles.link} onClick={() => setIsCancelling(false)}>
            Цуцлахгүй, буцах
          </button>
        </div>
      ) : (
        <div className={styles.secondary}>
          {previous ? (
            <button
              type="button"
              className={styles.link}
              disabled={processing}
              onClick={() => change(previous)}
            >
              Нэг алхам буцаах
            </button>
          ) : null}
          <button
            type="button"
            className={`${styles.link} ${styles.danger}`}
            disabled={processing}
            onClick={() => setIsCancelling(true)}
          >
            Захиалга цуцлах
          </button>
        </div>
      )}
    </div>
  )
}
