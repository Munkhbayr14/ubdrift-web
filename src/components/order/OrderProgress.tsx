import { CheckIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import { orderStatusLabel, type OrderStatus } from '@/lib/orders/status'
import type { Order } from '@/payload-types'

const STEPS: OrderStatus[] = ['pending_payment', 'paid', 'preparing', 'shipped', 'delivered']

type OrderProgressProps = { status: OrderStatus; deliveryMethod: Order['deliveryMethod'] }

/** Захиалгын явц. Очиж авах захиалгад "Илгээсэн" алхам байхгүй. */
export function OrderProgress({ status, deliveryMethod }: OrderProgressProps) {
  if (status === 'cancelled') {
    return <p className="font-display text-lg font-semibold">Захиалга цуцлагдсан</p>
  }

  const steps = STEPS.filter(
    (step) => step !== 'shipped' || deliveryMethod !== 'pickup' || status === 'shipped',
  )
  const current = steps.indexOf(status)

  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => {
        // Хүлээгдэж буй төлбөр бол одоо хийх алхам; бусад төлөв хүрсэн даруйдаа биелсэн
        const done = index < current || (index === current && status !== 'pending_payment')
        const isCurrent = index === current
        const label = step === 'delivered' && deliveryMethod === 'pickup' ? 'Авсан' : null
        return (
          <li
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-8 bottom-0 left-4 w-0.5 -translate-x-1/2',
                  index < current ? 'bg-accent-ink' : 'bg-line-strong',
                )}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full border-2',
                done
                  ? 'border-accent bg-accent text-accent-fg'
                  : isCurrent
                    ? 'border-accent-ink'
                    : 'border-line-strong',
              )}
            >
              {done ? <CheckIcon className="size-4" /> : null}
            </span>
            <span className={cn('pt-1', isCurrent ? 'font-semibold' : !done && 'text-fg-muted')}>
              {step === 'pending_payment' && done
                ? 'Захиалга хүлээн авсан'
                : (label ?? orderStatusLabel(step))}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
