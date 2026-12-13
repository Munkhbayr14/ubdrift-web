'use client'

import { useRowLabel } from '@payloadcms/ui'

import { HOME_SECTION_TYPES } from '@/lib/home-sections'

/** "Хэсгүүд" жагсаалтын хумигдсан мөрийн нэр: "Сэтгэгдэл — Худалдан авагчдын сэтгэгдэл" */
export function HomeSectionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ type?: string; title?: string; isActive?: boolean }>()
  const section = HOME_SECTION_TYPES.find((option) => option.value === data?.type)
  if (!section) return <span>Хэсэг {(rowNumber ?? 0) + 1}</span>

  return (
    <span>
      {section.label}
      {data.title && data.title !== section.label ? ` — ${data.title}` : ''}
      {data.isActive ? '' : ' (нуусан)'}
    </span>
  )
}
