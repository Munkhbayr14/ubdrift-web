import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { ArrowRightIcon } from '@/components/ui/icons'

/** Идэвхтэй баннер байхгүй үеийн эхлэл: дэлгүүр юу зардгийг шууд хэлнэ. Баннер нэмэхэд Hero орлоно. */
export function IntroHero() {
  return (
    <section
      data-theme="dark"
      aria-labelledby="intro-heading"
      className="relative -mt-19 overflow-hidden bg-bg text-fg"
    >
      {/* Дрифтийн үлдээсэн дугуйн хос мөр (жижиг дэлгэцэд текстийг халхлах тул гарахгүй) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMaxYMid slice"
        fill="none"
        className="absolute inset-y-0 right-0 hidden h-full w-1/2 lg:block"
      >
        <g stroke="var(--color-accent)" strokeWidth="26" strokeDasharray="9 5">
          <path d="M130 640C190 360 380 210 840 170" />
          <path d="M270 640C320 450 470 340 840 310" />
        </g>
      </svg>
      <Container className="relative pt-36 pb-14 md:pt-48 md:pb-24">
        <h2
          id="intro-heading"
          className="max-w-[12ch] font-display text-display font-bold text-balance"
        >
          RC дрифт машины дэлгүүр
        </h2>
        <p className="mt-4 max-w-md text-base text-pretty text-fg/85 md:text-lg">
          Машинаа сонгоод сагсалж, QPay-ээр төлнө. Улаанбаатар болон орон нутагт хүргэнэ.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/cars" className={buttonClasses({ size: 'lg' })}>
            Машинууд үзэх
            <ArrowRightIcon />
          </Link>
          <Link href="/contact" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            Холбоо барих
          </Link>
        </div>
      </Container>
    </section>
  )
}
