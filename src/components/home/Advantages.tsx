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
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = ICONS[item.icon]
        return (
          <li
            key={item.id ?? item.title}
            className="flex gap-4 rounded-lg border border-line bg-surface p-5 lg:flex-col lg:p-6"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-accent text-accent-fg">
              <Icon className="size-6" />
            </span>
            <div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-pretty text-fg-muted">
                {item.text}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
