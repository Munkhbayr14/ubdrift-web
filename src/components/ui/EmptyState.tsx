import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type EmptyStateProps = {
  title: string
  description?: string
  /** Дээд талын icon (жишээ: <BagIcon />) */
  icon?: ReactNode
  /** Үйлдлийн товч/холбоос */
  action?: ReactNode
  className?: string
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-lg border border-dashed border-line px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-surface-2 text-fg-muted [&_svg]:size-7">
          {icon}
        </div>
      ) : null}
      <p className="font-display text-lg font-semibold">{title}</p>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-fg-muted text-pretty">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
