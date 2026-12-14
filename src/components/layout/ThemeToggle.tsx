'use client'

import { useEffect } from 'react'

import { MoonIcon, SunIcon } from '@/components/ui/icons'
import { applyTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme'

import { headerIconButtonClasses } from './icon-button'

function toggleTheme() {
  const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next)
  } catch {
    // Private mode: зөвхөн энэ хуудсанд үйлчилнэ
  }
}

type ThemeToggleProps = {
  /** Гар утасны цэсэнд: icon-ийн хажууд нэр нь харагдсан бүтэн өргөн мөр */
  withLabel?: boolean
}

/** Light/dark солих товч. Icon-ийг CSS (`dark:`) сонгодог тул React state, hydration зөрөө байхгүй. */
export function ThemeToggle({ withLabel = false }: ThemeToggleProps) {
  // 404 дээр React <html>-ийг хөтөч дээр шинээр зурдаг тул <head>-ийн script ажилладаггүй:
  // хадгалсан сонголтыг энд дахин тавина. Бусад хуудсанд аль хэдийн тавигдсан байдаг.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark') applyTheme('dark')
    } catch {
      // Private mode: анхны light горим үлдэнэ
    }
  }, [])

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={
        withLabel
          ? 'flex min-h-14 w-full items-center gap-3 font-semibold text-fg-muted transition-colors hover:text-fg'
          : headerIconButtonClasses
      }
    >
      <MoonIcon className="size-6 dark:hidden" />
      <SunIcon className="hidden size-6 dark:block" />
      <span className={withLabel ? 'dark:hidden' : 'sr-only dark:hidden'}>
        Бараан горимд шилжих
      </span>
      <span className={withLabel ? 'hidden dark:block' : 'sr-only hidden dark:block'}>
        Цайвар горимд шилжих
      </span>
    </button>
  )
}
