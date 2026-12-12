'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { CloseIcon } from './icons'

type SheetProps = {
  open: boolean
  /** open-ийг false болгох (Esc, арын хэсэг, хаах товч) */
  onClose: () => void
  title: string
  side?: 'left' | 'right'
  /** Доод хэсэгт тогтмол харагдах агуулга (жишээ: сагсны нийт дүн, товч) */
  footer?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Хажуугаас гарч ирэх самбар (гар утасны цэс, сагс).
 * Native <dialog>.showModal(): focus дотроо хоригдоно, Esc-ээр хаагдана,
 * хаагдахад focus нээсэн товч руу буцна.
 */
export function Sheet({
  open,
  onClose,
  title,
  side = 'right',
  footer,
  children,
  className,
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      data-side={side}
      aria-labelledby={titleId}
      // Esc дарж хаахад (native close event) state-ийг шинэчилнэ
      onClose={onClose}
      // Арын бараан хэсэг дээр дарахад хаагдана (dialog-ийн өөрийн талбай = backdrop)
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn(
        'sheet fixed inset-y-0 m-0 h-dvh max-h-none w-[min(24rem,88vw)] max-w-none bg-surface p-0 text-fg shadow-lg',
        side === 'right'
          ? 'right-0 left-auto border-l border-line'
          : 'right-auto left-0 border-r border-line',
        className,
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line pr-2 pl-5">
          <h2 id={titleId} className="font-display text-base font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="flex size-11 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
        {footer ? <div className="shrink-0 border-t border-line p-5">{footer}</div> : null}
      </div>
    </dialog>
  )
}
