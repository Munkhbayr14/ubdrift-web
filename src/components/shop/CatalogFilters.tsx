'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import {
  CATALOG_SORTS,
  catalogHref,
  countActiveFilters,
  type CatalogQuery,
  type CatalogSort,
} from '@/lib/catalog-query'
import { cn } from '@/lib/cn'

import { useCatalogNavigation } from './CatalogNavigation'

type Option = { label: string; value: string }

type FilterState = {
  category: string
  scale: string
  min: string
  max: string
  inStock: boolean
  onSale: boolean
}

function stateFromQuery(query: CatalogQuery): FilterState {
  return {
    category: query.category ?? '',
    scale: query.scale ?? '',
    min: query.minPrice?.toString() ?? '',
    max: query.maxPrice?.toString() ?? '',
    inStock: query.inStock,
    onSale: query.onSale,
  }
}

function toMoney(value: string): number | null {
  return /^\d{1,12}$/.test(value.trim()) ? Number(value.trim()) : null
}

type CatalogFiltersProps = {
  query: CatalogQuery
  categoryOptions: Option[]
  scaleOptions: Option[]
  className?: string
}

/**
 * Шүүлтүүр. Сонголт өөрчлөгдөхөд шууд, үнийн хүрээ "Үнээр шүүх" эсвэл Enter дарахад хэрэглэгдэнэ.
 * JS-гүй үед энгийн GET form болж ажиллана.
 */
export function CatalogFilters({
  query,
  categoryOptions,
  scaleOptions,
  className,
}: CatalogFiltersProps) {
  const { navigate } = useCatalogNavigation()
  const currentHref = catalogHref(query)
  const [state, setState] = useState(() => stateFromQuery(query))
  // URL өөр газраас (цэвэрлэх, буцах товч) өөрчлөгдвөл талбаруудыг шинэчилнэ
  const [syncedHref, setSyncedHref] = useState(currentHref)
  if (syncedHref !== currentHref) {
    setSyncedHref(currentHref)
    setState(stateFromQuery(query))
  }

  const apply = (next: FilterState) => {
    const href = catalogHref(query, {
      category: next.category || null,
      scale: next.scale || null,
      minPrice: toMoney(next.min),
      maxPrice: toMoney(next.max),
      inStock: next.inStock,
      onSale: next.onSale,
      page: 1,
    })
    if (href !== currentHref) navigate(href)
  }

  const update = (patch: Partial<FilterState>, applyNow = true) => {
    const next = { ...state, ...patch }
    setState(next)
    if (applyNow) apply(next)
  }

  const hasFilters = countActiveFilters(query) > 0

  return (
    <form
      action="/cars"
      method="get"
      onSubmit={(event) => {
        event.preventDefault()
        apply(state)
      }}
      className={cn('flex flex-col gap-6', className)}
    >
      {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
      {query.sort !== 'new' ? <input type="hidden" name="sort" value={query.sort} /> : null}

      <Select
        label="Ангилал"
        name="category"
        placeholder="Бүгд"
        options={categoryOptions}
        value={state.category}
        onChange={(event) => update({ category: event.target.value })}
      />

      <Select
        label="Масштаб"
        name="scale"
        placeholder="Бүгд"
        options={scaleOptions}
        value={state.scale}
        onChange={(event) => update({ scale: event.target.value })}
      />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1.5 text-sm font-semibold">Үнэ (₮)</legend>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Доод үнэ"
            hideLabel
            name="min"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="Доод"
            value={state.min}
            onChange={(event) => update({ min: event.target.value }, false)}
          />
          <Input
            label="Дээд үнэ"
            hideLabel
            name="max"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="Дээд"
            value={state.max}
            onChange={(event) => update({ max: event.target.value }, false)}
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="self-start">
          Үнээр шүүх
        </Button>
      </fieldset>

      <fieldset className="flex flex-col gap-1">
        <legend className="sr-only">Нэмэлт шүүлтүүр</legend>
        <Checkbox
          name="stock"
          label="Зөвхөн бэлэн байгаа"
          checked={state.inStock}
          onChange={(checked) => update({ inStock: checked })}
        />
        <Checkbox
          name="sale"
          label="Зөвхөн хямдралтай"
          checked={state.onSale}
          onChange={(checked) => update({ onSale: checked })}
        />
      </fieldset>

      {hasFilters ? (
        <button
          type="button"
          onClick={() =>
            navigate(
              catalogHref(query, {
                category: null,
                scale: null,
                minPrice: null,
                maxPrice: null,
                inStock: false,
                onSale: false,
                page: 1,
              }),
            )
          }
          className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
        >
          Шүүлтүүр цэвэрлэх
        </button>
      ) : null}
    </form>
  )
}

function Checkbox({
  name,
  label,
  checked,
  onChange,
}: {
  name: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
      <input
        type="checkbox"
        name={name}
        value="1"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-5 shrink-0 cursor-pointer rounded-sm accent-accent-ink"
      />
      {label}
    </label>
  )
}

/** Эрэмбэ: сонгоход шууд хэрэглэгдэнэ, хуудаслалт эхнээсээ эхэлнэ. */
export function CatalogSortSelect({
  query,
  className,
}: {
  query: CatalogQuery
  className?: string
}) {
  const { navigate } = useCatalogNavigation()
  return (
    <Select
      label="Эрэмбэлэх"
      hideLabel
      options={CATALOG_SORTS}
      value={query.sort}
      onChange={(event) =>
        navigate(catalogHref(query, { sort: event.target.value as CatalogSort, page: 1 }))
      }
      className={className}
    />
  )
}
