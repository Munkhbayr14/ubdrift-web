import type { ReactNode } from 'react'

import { Container } from './Container'

type MessageScreenProps = {
  title: string
  description: string
  /** Товч, холбоосууд */
  actions: ReactNode
}

/** Бүтэн хуудасны мэдээлэл: 404, алдаа. Замаасаа гарсан машины дугуйн мөртэй. */
export function MessageScreen({ title, description, actions }: MessageScreenProps) {
  return (
    <Container className="grid items-center gap-8 py-section md:grid-cols-2">
      <div className="max-md:order-2">
        <h1 className="font-display text-display font-bold text-balance">{title}</h1>
        <p className="mt-4 max-w-md text-fg-muted text-pretty">{description}</p>
        <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        fill="none"
        stroke="currentColor"
        className="w-full max-w-md justify-self-center text-fg max-md:max-w-60"
      >
        {/* Замын ирмэг */}
        <path d="M20 290C20 150 150 60 390 60" strokeWidth="3" className="text-line-strong" />
        <path d="M150 290C150 220 220 170 390 170" strokeWidth="3" className="text-line-strong" />
        {/* Эргэлтээ алдаж гадагш гарсан хос мөр */}
        <g strokeWidth="15" strokeDasharray="8 4">
          <path d="M72 290C78 190 110 110 140 14" />
          <path d="M112 290C116 200 150 120 192 14" />
        </g>
      </svg>
    </Container>
  )
}
