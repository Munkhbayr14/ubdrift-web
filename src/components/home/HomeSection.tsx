import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

type HomeSectionProps = {
  id: string
  title: string
  subtitle?: string | null
  action?: { label: string; href: string }
  children: ReactNode
}

/** Нүүр хуудасны нэг хэсэг: гарчиг (admin-аас) + агуулга, хоорондоо ижил зайтай. */
export function HomeSection({ id, title, subtitle, action, children }: HomeSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-20">
      <Container>
        <SectionHeading
          id={`${id}-heading`}
          title={title}
          description={subtitle ?? undefined}
          action={action}
        />
        <div className="mt-5 sm:mt-7">{children}</div>
      </Container>
    </section>
  )
}
