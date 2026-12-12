import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

/** Хуудасны үндсэн өргөн (max 80rem) ба хажуугийн зай. */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-page px-gutter', className)} {...props} />
}
