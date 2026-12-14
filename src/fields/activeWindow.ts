import type { Field, Where } from 'payload'

const dateTimeAdmin = {
  date: {
    pickerAppearance: 'dayAndTime',
    displayFormat: 'yyyy.MM.dd HH:mm',
    timeFormat: 'HH:mm',
  },
} as const

/** isActive + startsAt/endsAt. Огноо хоосон бол тэр талдаа хязгааргүй. */
export const activeWindowFields: Field[] = [
  {
    name: 'isActive',
    label: 'Сайтад харуулах',
    type: 'checkbox',
    defaultValue: true,
    admin: {
      position: 'sidebar',
      components: { Cell: '@/components/admin/Cells#ActiveCell' },
    },
  },
  {
    name: 'startsAt',
    label: 'Хэзээнээс',
    type: 'date',
    admin: {
      ...dateTimeAdmin,
      position: 'sidebar',
      description: 'Хоосон бол шууд эхэлнэ',
    },
  },
  {
    name: 'endsAt',
    label: 'Хэзээ хүртэл',
    type: 'date',
    admin: {
      ...dateTimeAdmin,
      position: 'sidebar',
      description: 'Хоосон бол өөрөө дуусахгүй',
    },
    validate: (
      value: Date | string | null | undefined,
      { siblingData }: { siblingData: Partial<{ startsAt: string | null }> },
    ) => {
      if (value && siblingData?.startsAt && new Date(value) <= new Date(siblingData.startsAt)) {
        return 'Дуусах огноо эхлэх огнооноос хойш байх ёстой'
      }
      return true
    },
  },
]

type ActiveWindow = {
  isActive?: boolean | null
  startsAt?: string | null
  endsAt?: string | null
}

/**
 * activeNowWhere-ийн JS хувилбар. Кэшэд бүх идэвхтэй бичлэгийг хадгалж, хугацааг хүсэлт бүрт
 * шалгана: ингэснээр баннер, хямдрал товлосон мөчдөө эхэлж/дуусна (кэш шинэчлэгдэхийг хүлээхгүй).
 */
export function isActiveNow(item: ActiveWindow, now: Date = new Date()): boolean {
  if (!item.isActive) return false
  const time = now.getTime()
  if (item.startsAt && new Date(item.startsAt).getTime() > time) return false
  return !(item.endsAt && new Date(item.endsAt).getTime() < time)
}

/** `now` мөчид идэвхтэй бичлэгүүдийн query (access болон local API-д). */
export function activeNowWhere(now: Date = new Date()): Where {
  const iso = now.toISOString()
  return {
    and: [
      { isActive: { equals: true } },
      { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: iso } }] },
      { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than_equal: iso } }] },
    ],
  }
}
