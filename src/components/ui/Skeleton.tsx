import { cn } from '@/lib/cn'

/** Ачаалж буй агуулгын байрлагч. Хэмжээ, хэлбэрийг className-аар өгнө. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-surface-2', className)} />
  )
}
