'use client'

import Form from 'next/form'
import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { SearchIcon } from '@/components/ui/icons'
import { Input } from '@/components/ui/Input'
import { Sheet } from '@/components/ui/Sheet'

/** Header-ийн хайлт: нэр эсвэл SKU-гаар /cars?q=… руу шилжинэ. */
export function SearchButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Хайх"
        aria-haspopup="dialog"
        className="flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-2"
      >
        <SearchIcon className="size-6" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Хайх" side="right">
        <Form action="/cars" onSubmit={() => setOpen(false)} className="flex flex-col gap-4">
          <Input
            label="Машины нэр эсвэл SKU"
            name="q"
            type="search"
            required
            maxLength={100}
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Жишээ: drift, 4WD"
          />
          <Button type="submit" className="w-full">
            <SearchIcon />
            Хайх
          </Button>
        </Form>
      </Sheet>
    </>
  )
}
