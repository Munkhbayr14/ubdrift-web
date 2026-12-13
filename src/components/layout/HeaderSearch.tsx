import Form from 'next/form'

import { SearchIcon } from '@/components/ui/icons'

/** Том дэлгэцэд header дотор шууд харагдах хайлт. Жижиг дэлгэцэд SearchButton. */
export function HeaderSearch() {
  return (
    <Form action="/cars" role="search" className="relative hidden w-56 xl:block">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-fg" />
      <input
        type="search"
        name="q"
        required
        maxLength={100}
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Машины нэр эсвэл SKU-гаар хайх"
        placeholder="Машин хайх"
        className="h-11 w-full rounded-lg bg-fg/6 pr-3 pl-11 text-sm font-medium text-fg transition-colors placeholder:text-fg/75 hover:bg-fg/10"
      />
    </Form>
  )
}
