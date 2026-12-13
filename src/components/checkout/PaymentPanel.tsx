'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'

import { renewOrderInvoice } from '@/app/(frontend)/checkout/actions'
import type { OrderStatusResponse } from '@/app/api/orders/[orderNumber]/status/route'
import { Button } from '@/components/ui/Button'
import { SpinnerIcon } from '@/components/ui/icons'
import { formatMoney } from '@/lib/format'
import type { QPayDeeplink } from '@/lib/qpay/client'

const POLL_INTERVAL_MS = 4000

type PaymentPanelProps = {
  orderNumber: string
  total: number
  /** null = QPay нэхэмжлэх үүсээгүй (QPay түр ажиллахгүй байсан) */
  invoice: { qrImage: string; urls: QPayDeeplink[]; expiresAt: string } | null
}

function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** QR (том дэлгэц) / банкны аппын товчнууд (гар утас) + төлбөр орсон эсэхийг 4 секунд тутам шалгана. */
export function PaymentPanel({ orderNumber, total, invoice }: PaymentPanelProps) {
  const router = useRouter()
  /** Клиент дээр эхний tick хүртэл null: server, client-ийн цаг зөрж hydration эвдрэхгүй */
  const [now, setNow] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [renewing, startRenew] = useTransition()

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let stopped = false
    let inFlight = false

    const check = async () => {
      if (stopped || inFlight || document.visibilityState === 'hidden') return
      inFlight = true
      try {
        const response = await fetch(`/api/orders/${orderNumber}/status`, { cache: 'no-store' })
        if (!response.ok || stopped) return
        const { status } = (await response.json()) as OrderStatusResponse
        if (status === 'pending_payment' || stopped) return
        stopped = true
        if (status === 'cancelled') router.refresh()
        else router.replace(`/checkout/success/${orderNumber}`)
      } catch {
        // Сүлжээ түр тасарсан: дараагийн удаа дахин шалгана
      } finally {
        inFlight = false
      }
    }

    const timer = window.setInterval(check, POLL_INTERVAL_MS)
    // Банкны аппаас буцаж ирэхэд хүлээлгүй шалгана
    document.addEventListener('visibilitychange', check)
    return () => {
      stopped = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [orderNumber, router])

  const remaining = invoice && now !== null ? new Date(invoice.expiresAt).getTime() - now : null
  const expired = remaining !== null && remaining <= 0

  const renew = () => {
    setError(null)
    startRenew(async () => {
      try {
        const result = await renewOrderInvoice(orderNumber)
        if (!result.ok) setError(result.message)
        else if (result.status === 'pending_payment') router.refresh()
        else router.replace(`/checkout/success/${orderNumber}`)
      } catch {
        setError('Сүлжээний алдаа гарлаа. Дахин оролдоно уу.')
      }
    })
  }

  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-line bg-surface p-5 sm:p-8">
      <dl className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <dt className="text-sm text-fg-muted">Төлөх дүн</dt>
          <dd className="font-display text-2xl font-semibold tabular-nums sm:text-3xl">
            {formatMoney(total)}
          </dd>
        </div>
        <div className="sm:text-right">
          <dt className="text-sm text-fg-muted">Захиалгын дугаар</dt>
          <dd className="font-semibold tabular-nums">{orderNumber}</dd>
        </div>
      </dl>

      {invoice && !expired ? (
        <div className="mt-6 grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
          <div className="max-md:order-2">
            <p className="mb-3 text-sm font-semibold md:hidden">Өөр утсаар уншуулах бол</p>
            {/* QR цагаан дэвсгэртэй байх ёстой (dark горимд ч уншигдана) */}
            <div className="mx-auto w-60 rounded-lg border border-line bg-white p-3">
              <Image
                src={`data:image/png;base64,${invoice.qrImage}`}
                alt={`QPay QR код, ${formatMoney(total)}`}
                width={240}
                height={240}
                unoptimized
                className="size-full"
              />
            </div>
          </div>

          <div>
            <h2 className="font-display text-base font-semibold">
              <span className="md:hidden">Банкны аппаа сонгоно уу</span>
              <span className="max-md:hidden">Хэрхэн төлөх вэ</span>
            </h2>
            <ol className="mt-4 hidden list-decimal flex-col gap-2 pl-5 text-fg-muted md:flex">
              <li>Банкны аппаа нээнэ.</li>
              <li>QR уншуулах хэсгээр энэ кодыг уншуулна.</li>
              <li>Дүнгээ шалгаад төлбөрөө баталгаажуулна.</li>
            </ol>
            <ul className="mt-4 grid grid-cols-2 gap-2 md:hidden">
              {invoice.urls.map((bank) => (
                <li key={bank.link}>
                  <a
                    href={bank.link}
                    className="flex h-full min-h-14 items-center gap-3 rounded-md border border-line-strong px-3 py-2 text-sm leading-tight font-semibold transition-colors hover:border-fg-muted"
                  >
                    <Image
                      src={bank.logo}
                      alt=""
                      width={32}
                      height={32}
                      unoptimized
                      className="size-8 shrink-0 rounded-sm"
                    />
                    {bank.description || bank.name}
                  </a>
                </li>
              ))}
            </ul>
            <p role="status" className="mt-6 flex items-center gap-3 text-sm font-semibold">
              <SpinnerIcon className="size-5 shrink-0 animate-spin text-accent-ink" />
              Төлбөр хүлээж байна. Төлсний дараа энэ хуудас өөрөө шилжинэ.
            </p>
            {remaining !== null ? (
              <p className="mt-2 text-sm text-fg-muted tabular-nums">
                QR хүчинтэй хугацаа: {formatCountdown(remaining)}
              </p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-start gap-4">
          <p className="font-semibold">
            {expired
              ? 'QR кодын хугацаа дууслаа.'
              : 'QPay нэхэмжлэх үүсгэж чадсангүй. Таны захиалга хадгалагдсан.'}
          </p>
          <p className="text-sm text-fg-muted">
            Хэрэв та аль хэдийн төлсөн бол дахин төлөх хэрэггүй: товч дарахад эхлээд төлбөрийг
            шалгана.
          </p>
          <Button size="lg" onClick={renew} loading={renewing}>
            Дахин үүсгэх
          </Button>
        </div>
      )}

      {error ? (
        <p role="alert" className="mt-5 text-sm font-medium text-sale-ink">
          {error}
        </p>
      ) : null}
    </div>
  )
}
