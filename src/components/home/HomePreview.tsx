'use client'

import { useEffect, useRef, useState } from 'react'

import { Container } from '@/components/ui/Container'
import {
  EMPTY_SECTION_HINTS,
  HOME_SECTION_CLICK,
  HOME_SECTION_TYPES,
  type HomeSectionType,
} from '@/lib/home-sections'

import { HomeSections, type HomeLayout, type HomeSectionContent } from './HomeSections'

/** Форм бөглөж дуусаагүй байж болох тул дутуу мөрийг алгасна. */
function toLayout(data: Partial<HomeLayout>): HomeLayout {
  // Payload хоосон жагсаалтыг 0 гэж илгээдэг
  const rows = <T,>(value: T[] | null | undefined) => (Array.isArray(value) ? value : [])
  return {
    sections: rows(data.sections).filter((section) => section.type),
    advantages: rows(data.advantages).filter((item) => item.icon && item.title),
    cta: data.cta,
  }
}

/** Зассан, эсвэл байр нь солигдсон эхний хэсэг */
function findChanged(previous: HomeLayout, next: HomeLayout): HomeSectionType | undefined {
  return next.sections?.find(
    (section, index) => JSON.stringify(section) !== JSON.stringify(previous.sections?.[index]),
  )?.type
}

type HomePreviewProps = { saved: HomeLayout; content: HomeSectionContent }

/** Admin-ы формын хадгалаагүй өөрчлөлтийг шууд харуулна. Хэсэг дээр дарахад форм дээр нээгдэнэ. */
export function HomePreview({ saved, content }: HomePreviewProps) {
  const [home, setHome] = useState<HomeLayout>(saved)
  const received = useRef<HomeLayout>(null)
  const changed = useRef<HomeSectionType>(undefined)

  useEffect(() => {
    const { origin } = window.location
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin || event.data?.type !== 'payload-live-preview') return
      if (!event.data.data) return
      const next = toLayout(event.data.data)
      changed.current = received.current ? findChanged(received.current, next) : undefined
      received.current = next
      setHome(next)
    }
    // Холбоос, сагсны товч ажиллуулахгүй: энэ цонх зөвхөн харахад зориулагдсан
    const onClick = (event: MouseEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const section = (event.target as Element).closest<HTMLElement>('[data-home-section]')
      if (section) {
        window.parent.postMessage(
          { type: HOME_SECTION_CLICK, section: section.dataset.homeSection },
          origin,
        )
      }
    }
    window.addEventListener('message', onMessage)
    document.addEventListener('click', onClick, true)
    window.parent.postMessage({ type: 'payload-live-preview', ready: true }, origin)
    return () => {
      window.removeEventListener('message', onMessage)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  // Зассан хэсэг дэлгэцээс гадуур байвал түүн рүү гүйлгэнэ
  useEffect(() => {
    if (!changed.current) return
    document
      .querySelector(`[data-home-section="${changed.current}"]`)
      ?.scrollIntoView({ block: 'center' })
  }, [home])

  return <HomeSections home={home} content={content} renderEmpty={renderEmpty} />
}

function renderEmpty(type: HomeSectionType) {
  return (
    <Container>
      <div className="rounded-lg border border-dashed border-line p-5 text-sm text-fg-muted">
        <p className="font-semibold text-fg">
          {HOME_SECTION_TYPES.find((option) => option.value === type)?.label}: одоогоор хоосон
        </p>
        <p className="mt-1">{EMPTY_SECTION_HINTS[type]}</p>
      </div>
    </Container>
  )
}
