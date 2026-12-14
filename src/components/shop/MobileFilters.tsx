'use client'

import { useState, type ComponentProps } from 'react'

import { Button } from '@/components/ui/Button'
import { FilterIcon } from '@/components/ui/icons'
import { Sheet } from '@/components/ui/Sheet'
import { countActiveFilters } from '@/lib/catalog-query'

import { CatalogFilters } from './CatalogFilters'

type MobileFiltersProps = ComponentProps<typeof CatalogFilters> & {
  /** Одоогийн шүүлтүүрээр олдсон барааны тоо */
  total: number
}

/** Гар утас, таблетад шүүлтүүр Sheet дотор нээгдэнэ (lg-ээс дээш sidebar-т). */
export function MobileFilters({ total, ...filterProps }: MobileFiltersProps) {
  const [open, setOpen] = useState(false)
  const activeCount = countActiveFilters(filterProps.query)

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="h-12 lg:hidden"
      >
        <FilterIcon />
        Шүүлтүүр
        {activeCount > 0 ? (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-fg">
            {activeCount}
            <span className="sr-only"> идэвхтэй</span>
          </span>
        ) : null}
      </Button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Шүүлтүүр"
        side="right"
        footer={
          <Button className="w-full" onClick={() => setOpen(false)}>
            {total > 0 ? `${total} бараа харах` : 'Хаах'}
          </Button>
        }
      >
        <CatalogFilters {...filterProps} />
      </Sheet>
    </>
  )
}
