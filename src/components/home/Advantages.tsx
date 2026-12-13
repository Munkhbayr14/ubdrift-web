import type { ComponentType, SVGProps } from 'react'

import {
  PhoneIcon,
  QrIcon,
  ShieldIcon,
  StarIcon,
  TruckIcon,
  WrenchIcon,
} from '@/components/ui/icons'
import type { AdvantageIcon } from '@/lib/home-sections'

const ICONS: Record<AdvantageIcon, ComponentType<SVGProps<SVGSVGElement>>> = {
  truck: TruckIcon,
  shield: ShieldIcon,
  wrench: WrenchIcon,
  qr: QrIcon,
  star: StarIcon,
  phone: PhoneIcon,
}

type AdvantagesProps = {
  items: { id?: string | null; icon: AdvantageIcon; title: string; text: string }[]
}

export function Advantages({ items }: AdvantagesProps) {
  return (
    <ul className="grid gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = ICONS[item.icon]
        return (
          <li key={item.id ?? item.title} className="flex gap-4 lg:flex-col">
            <Icon className="size-7 shrink-0 text-accent-ink" />
            <div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-pretty text-fg-muted">{item.text}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
