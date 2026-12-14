import type { ReactNode } from 'react'

import type { HomeSectionType } from '@/lib/home-sections'
import type { HomePage } from '@/payload-types'

import { Advantages } from './Advantages'
import { CtaBand } from './CtaBand'
import { HomeSection } from './HomeSection'

/** Admin-аас удирддаг хэсэг. Угсрах дэлгэц дээр хадгалаагүй утга нь шууд ирнэ. */
export type HomeLayout = Pick<HomePage, 'sections' | 'advantages' | 'cta'>

/** Бараа, ангилал, сэтгэгдлийн блок. Агуулгагүй бол байхгүй. */
export type HomeSectionContent = Partial<
  Record<HomeSectionType, { body: ReactNode; action?: { label: string; href: string } }>
>

type HomeSectionsProps = {
  home: HomeLayout
  content: HomeSectionContent
  /** Агуулгагүй хэсгийн оронд харуулах зүйл. Сайтад өгөхгүй: хоосон хэсэг нуугдана. */
  renderEmpty?: (type: HomeSectionType) => ReactNode
}

/** Нүүр хуудасны хэсгүүд admin-д тавьсан дарааллаар. */
export function HomeSections({ home, content, renderEmpty }: HomeSectionsProps) {
  const { advantages, cta } = home

  const renderSection = ({
    type,
    title,
    subtitle,
  }: NonNullable<HomeLayout['sections']>[number]) => {
    if (type === 'cta') {
      return cta?.label && cta.link ? (
        <CtaBand title={title} subtitle={subtitle} label={cta.label} href={cta.link} />
      ) : null
    }
    const section: HomeSectionContent[HomeSectionType] =
      type === 'advantages'
        ? advantages?.length
          ? { body: <Advantages items={advantages} /> }
          : undefined
        : content[type]
    return section ? (
      <HomeSection id={type} title={title} subtitle={subtitle} action={section.action}>
        {section.body}
      </HomeSection>
    ) : null
  }

  return (
    <div className="flex flex-col gap-section pt-8 sm:pt-12">
      {(home.sections ?? [])
        .filter((section) => section.isActive)
        .map((section) => {
          const rendered = renderSection(section) ?? renderEmpty?.(section.type)
          return rendered ? (
            <div key={section.id ?? section.type} data-home-section={section.type}>
              {rendered}
            </div>
          ) : null
        })}
    </div>
  )
}
