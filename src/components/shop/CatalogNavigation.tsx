'use client'

import { useRouter } from 'next/navigation'
import { createContext, use, useTransition, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

type CatalogNavigationValue = {
  /** URL-ийг солиод (түүхэнд нэмэхгүй) server-ээс шинэ үр дүн авна */
  navigate: (href: string) => void
  pending: boolean
}

const CatalogNavigationContext = createContext<CatalogNavigationValue | null>(null)

export function useCatalogNavigation(): CatalogNavigationValue {
  const value = use(CatalogNavigationContext)
  if (!value) throw new Error('useCatalogNavigation: CatalogNavigationProvider дотор ашиглана')
  return value
}

/** Шүүлтүүр, эрэмбэ өөрчлөгдөхөд үр дүн ачаалж буйг (pending) хуваалцана. */
export function CatalogNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const navigate = (href: string) => {
    startTransition(() => router.replace(href, { scroll: false }))
  }

  return (
    <CatalogNavigationContext value={{ navigate, pending }}>{children}</CatalogNavigationContext>
  )
}

/** Үр дүнгийн хэсэг: шинэ үр дүн ачаалж байх үед бүдгэрнэ. */
export function CatalogResults({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const { pending } = useCatalogNavigation()
  return (
    <div
      aria-busy={pending || undefined}
      className={cn('transition-opacity', pending && 'opacity-50', className)}
    >
      {children}
    </div>
  )
}
