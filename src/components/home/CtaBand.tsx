import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { ArrowRightIcon } from '@/components/ui/icons'

type CtaBandProps = {
  title: string
  subtitle?: string | null
  label: string
  href: string
}

/** Хуудасны төгсгөлийн lime уриалга. Аль ч горимд ижил өнгөтэй. */
export function CtaBand({ title, subtitle, label, href }: CtaBandProps) {
  return (
    <Container>
      <section
        aria-labelledby="cta-heading"
        className="relative overflow-hidden rounded-xl bg-accent px-6 py-10 text-accent-fg sm:px-10 sm:py-14"
      >
        {/* Дугуйн мөр: налуу хоёр зураас */}
        <span
          aria-hidden="true"
          className="absolute -inset-y-10 right-[12%] hidden w-10 rotate-[24deg] bg-accent-fg/8 md:block"
        />
        <span
          aria-hidden="true"
          className="absolute -inset-y-10 right-[22%] hidden w-10 rotate-[24deg] bg-accent-fg/8 md:block"
        />
        <div className="relative flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="cta-heading"
              className="max-w-[20ch] font-display text-2xl leading-tight font-bold text-balance sm:text-4xl"
            >
              {title}
            </h2>
            {subtitle ? <p className="mt-3 max-w-md text-pretty">{subtitle}</p> : null}
          </div>
          <Link
            href={href}
            className="inline-flex h-13 shrink-0 items-center gap-2 self-start rounded-lg bg-accent-fg px-7 font-semibold text-accent transition-[background-color,scale] hover:bg-accent-fg/85 focus-visible:outline-accent-fg active:scale-[0.98] md:self-auto"
          >
            {label}
            <ArrowRightIcon className="size-5" />
          </Link>
        </div>
      </section>
    </Container>
  )
}
