'use client'

import { useState, type RefObject } from 'react'

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scroll-snap track-ийн идэвхтэй slide болон тийш гүйлгэх функц (зургийн gallery, нүүрний баннер) */
export function useSnapTrack(trackRef: RefObject<HTMLDivElement | null>, count: number) {
  const [active, setActive] = useState(0)

  const onScroll = () => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    setActive(Math.min(count - 1, Math.round(track.scrollLeft / track.clientWidth)))
  }

  const goTo = (index: number, instant = false) => {
    const track = trackRef.current
    if (!track) return
    const target = Math.max(0, Math.min(count - 1, index))
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: instant || prefersReducedMotion() ? 'instant' : 'smooth',
    })
  }

  return { active, onScroll, goTo }
}

export const snapTrackClasses =
  'scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [&>*]:w-full [&>*]:shrink-0 [&>*]:snap-center'
