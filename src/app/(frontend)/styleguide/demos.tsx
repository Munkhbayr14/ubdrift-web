'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { formatMoney } from '@/lib/format'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { Sheet } from '@/components/ui/Sheet'

/** Styleguide-д л ашиглагдах интерактив жишээнүүд */
export function QuantityStepperDemo() {
  const [qty, setQty] = useState(1)
  const [small, setSmall] = useState(2)

  return (
    <div className="flex flex-wrap items-center gap-6">
      <QuantityStepper value={qty} onChange={setQty} max={5} label="Жишээ тоо ширхэг" />
      <QuantityStepper
        value={small}
        onChange={setSmall}
        size="sm"
        max={3}
        label="Жижиг тоо ширхэг"
      />
      <QuantityStepper value={1} onChange={() => {}} disabled label="Идэвхгүй тоо ширхэг" />
    </div>
  )
}

export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false)

  return (
    <Button
      loading={loading}
      onClick={() => {
        setLoading(true)
        window.setTimeout(() => setLoading(false), 1500)
      }}
    >
      Дарж үзэх (1.5с)
    </Button>
  )
}

export function SheetDemo() {
  const [side, setSide] = useState<'left' | 'right' | null>(null)

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setSide('right')} aria-haspopup="dialog">
          Баруун Sheet
        </Button>
        <Button variant="secondary" onClick={() => setSide('left')} aria-haspopup="dialog">
          Зүүн Sheet
        </Button>
      </div>
      <Sheet
        open={side !== null}
        onClose={() => setSide(null)}
        side={side ?? 'right'}
        title={side === 'left' ? 'Зүүн самбар' : 'Сагс (жишээ)'}
        footer={
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span className="text-fg-muted">Нийт</span>
              <span className="text-lg font-bold tabular-nums">{formatMoney(1250000)}</span>
            </div>
            <Button size="lg" className="w-full" onClick={() => setSide(null)}>
              Захиалах
            </Button>
          </div>
        }
      >
        <p className="text-fg-muted">
          Tab дарахад focus самбар дотроо эргэлдэнэ. Esc эсвэл арын бараан хэсэг дээр дарахад
          хаагдана.
        </p>
        <div className="mt-6 h-[120vh] rounded-lg border border-dashed border-line p-4 text-sm text-fg-muted">
          Урт агуулга: зөвхөн самбар дотор гүйлгэгдэнэ.
        </div>
      </Sheet>
    </>
  )
}
