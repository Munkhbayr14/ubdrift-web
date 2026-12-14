'use client'

import { useLivePreviewContext } from '@payloadcms/ui'
import { useCallback, useEffect } from 'react'

import { PREVIEW_PHONE } from '@/lib/home-sections'

import styles from './HomeBuilder.module.css'

/** Компьютерын харагдацыг энэ өргөнөөр зурж, цонхондоо багтаан жижигрүүлнэ */
const DESKTOP_WIDTH = 1280

/** Баруун талын харагдацыг утас, компьютерын хэмжээгээр солих товч. */
export function PreviewDeviceField() {
  const { breakpoint, isLivePreviewing, setBreakpoint, setZoom } = useLivePreviewContext()
  const isPhone = breakpoint === PREVIEW_PHONE.name

  const showPhone = useCallback(() => {
    setZoom(1)
    setBreakpoint(PREVIEW_PHONE.name)
  }, [setBreakpoint, setZoom])

  const showDesktop = () => {
    const width = document.querySelector('.live-preview-window')?.clientWidth ?? DESKTOP_WIDTH
    setZoom(Math.min(1, width / DESKTOP_WIDTH))
    setBreakpoint('responsive')
  }

  // Худалдан авагчдын ихэнх нь утаснаас ордог тул утаснаас эхэлнэ
  useEffect(() => showPhone(), [showPhone])

  if (!isLivePreviewing) return null
  return (
    <div className={styles.device} role="group" aria-label="Харагдацын хэмжээ">
      <button type="button" aria-pressed={isPhone} onClick={showPhone}>
        Утсаар
      </button>
      <button type="button" aria-pressed={!isPhone} onClick={showDesktop}>
        Компьютероор
      </button>
    </div>
  )
}
