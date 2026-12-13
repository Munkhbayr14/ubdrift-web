import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/Badge'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { BagIcon, PlusIcon, SearchIcon } from '@/components/ui/icons'
import { Input } from '@/components/ui/Input'
import { Price } from '@/components/ui/Price'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { UB_DISTRICTS } from '@/lib/districts'

import { LoadingButtonDemo, QuantityStepperDemo, SheetDemo } from './demos'

/*
 * Дизайны системийн жишээ хуудас. Зөвхөн development орчинд (production-д 404).
 * Энд байгаа үнэ, нэр бүгд жишээ (mock) өгөгдөл.
 */
export const metadata: Metadata = {
  title: 'Styleguide',
  robots: { index: false, follow: false },
}

const COLORS = [
  { name: 'bg', className: 'bg-bg' },
  { name: 'surface', className: 'bg-surface' },
  { name: 'surface-2', className: 'bg-surface-2' },
  { name: 'line', className: 'bg-line' },
  { name: 'line-strong', className: 'bg-line-strong' },
  { name: 'fg', className: 'bg-fg' },
  { name: 'fg-muted', className: 'bg-fg-muted' },
  { name: 'accent', className: 'bg-accent' },
  { name: 'accent-ink', className: 'bg-accent-ink' },
  { name: 'primary', className: 'bg-primary' },
  { name: 'sale', className: 'bg-sale' },
  { name: 'sale-ink', className: 'bg-sale-ink' },
]

const RADII = ['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-full']
const SHADOWS = ['shadow-sm', 'shadow-md', 'shadow-lg']

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t border-line pt-10">
      <h2 className="mb-6 text-xs font-bold tracking-[0.2em] text-fg-muted uppercase">{title}</h2>
      {children}
    </section>
  )
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <Container className="py-10">
      <h1 className="font-display text-display font-bold">Styleguide</h1>
      <p className="mt-3 max-w-xl text-fg-muted">
        Дизайны token-ууд болон UI компонентууд. Зөвхөн development орчинд харагдана.
      </p>

      <Section title="Өнгө">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {COLORS.map((color) => (
            <li key={color.name} className="overflow-hidden rounded-lg border border-line">
              <div className={`h-16 ${color.className}`} />
              <p className="px-3 py-2 font-mono text-xs">--color-{color.name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Фонт">
        <div className="flex flex-col gap-4">
          <p className="font-display text-display font-bold">Дрифт хийх цаг</p>
          <p className="font-display text-heading font-semibold">Онцлох машинууд — Өндөр хурд</p>
          <p className="font-display text-lg font-semibold">Үнэгүй хүргэлт</p>
          <p className="max-w-prose">
            Manrope бие текст: 1:10 масштабтай, 4WD хөтлөгчтэй RC drift машин. Бүрэн угсарсан,
            батарей болон цэнэглэгчтэй. Өө, Үү үсэг зөв харагдана.
          </p>
          <p className="text-sm text-fg-muted">Туслах текст (fg-muted)</p>
        </div>
      </Section>

      <Section title="Radius ба shadow">
        <div className="flex flex-wrap gap-4">
          {RADII.map((radius) => (
            <div
              key={radius}
              className={`flex size-24 items-end bg-surface-2 p-2 font-mono text-[10px] ${radius}`}
            >
              {radius}
            </div>
          ))}
          {SHADOWS.map((shadow) => (
            <div
              key={shadow}
              className={`flex size-24 items-end rounded-lg border border-line bg-surface p-2 font-mono text-[10px] ${shadow}`}
            >
              {shadow}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Button">
        <div className="flex flex-col gap-6">
          {(['primary', 'secondary', 'ghost'] as const).map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-3">
              <Button variant={variant} size="sm">
                Жижиг
              </Button>
              <Button variant={variant}>Дунд</Button>
              <Button variant={variant} size="lg">
                Сагсанд нэмэх
              </Button>
              <Button variant={variant} disabled>
                Идэвхгүй
              </Button>
              <Button variant={variant} loading>
                Ачаалж байна
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              <PlusIcon />
              Icon-той
            </Button>
            <LoadingButtonDemo />
            <a href="#forms" className={buttonClasses({ variant: 'secondary' })}>
              Холбоос (товч шиг)
            </a>
          </div>
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="new" />
          <Badge variant="sale" />
          <Badge variant="sale">-15%</Badge>
          <Badge variant="soldout" />
        </div>
      </Section>

      <Section title="Price">
        <div className="flex flex-col gap-4">
          <Price price={1250000} size="sm" />
          <Price price={1250000} />
          <Price price={1250000} finalPrice={1062500} />
          <Price price={1250000} finalPrice={1062500} size="lg" />
        </div>
      </Section>

      <Section title="Form">
        <div id="forms" className="grid max-w-3xl gap-5 sm:grid-cols-2">
          <Input label="Нэр" placeholder="Бат-Эрдэнэ" required />
          <Input
            label="Утас"
            type="tel"
            inputMode="numeric"
            placeholder="99112233"
            hint="8 оронтой дугаар"
            required
          />
          <Input
            label="Утас (алдаатай)"
            type="tel"
            defaultValue="9911"
            error="8 оронтой утасны дугаар оруулна уу"
          />
          <Select
            label="Дүүрэг"
            placeholder="Сонгоно уу"
            options={UB_DISTRICTS}
            defaultValue=""
            required
          />
          <Input label="Идэвхгүй" defaultValue="Засах боломжгүй" disabled />
          <Input
            label="Хайх"
            hideLabel
            placeholder="Машин хайх…"
            type="search"
            className="sm:self-end"
          />
          <Textarea label="Хаяг" placeholder="Хороо, байр, орц, тоот" className="sm:col-span-2" />
        </div>
      </Section>

      <Section title="QuantityStepper">
        <QuantityStepperDemo />
      </Section>

      <Section title="Sheet / Drawer">
        <SheetDemo />
      </Section>

      <Section title="Skeleton">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="flex flex-col gap-3">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </Section>

      <Section title="SectionHeading">
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Шинэ ирсэн"
            title="Шинэ машинууд"
            description="Энэ сард ирсэн drift машинууд."
            action={{ label: 'Бүгдийг үзэх', href: '/cars' }}
          />
          <SectionHeading title="Ангилал" />
        </div>
      </Section>

      <Section title="EmptyState">
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState
            icon={<BagIcon />}
            title="Сагс хоосон байна"
            description="Таалагдсан машинаа сагсанд нэмээрэй."
            action={
              <Link href="/cars" className={buttonClasses()}>
                Машинууд үзэх
              </Link>
            }
          />
          <EmptyState
            icon={<SearchIcon />}
            title="Илэрц олдсонгүй"
            description="Өөр түлхүүр үгээр хайж үзнэ үү."
          />
        </div>
      </Section>

      <Section title="Container">
        <div className="rounded-lg border border-dashed border-accent-ink/50 p-4 text-sm text-fg-muted">
          Энэ хуудас бүхэлдээ Container дотор (max-w 80rem, хажуугийн зай clamp(1rem, 4vw, 2rem)).
        </div>
      </Section>
    </Container>
  )
}
