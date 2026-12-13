import type { ComponentType, SVGProps } from 'react'

import { FacebookIcon, InstagramIcon, TikTokIcon, YouTubeIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import type { SiteSetting } from '@/payload-types'

type SocialLink = NonNullable<SiteSetting['socialLinks']>[number]

const SOCIAL: Record<
  SocialLink['platform'],
  { label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }
> = {
  facebook: { label: 'Facebook', Icon: FacebookIcon },
  instagram: { label: 'Instagram', Icon: InstagramIcon },
  tiktok: { label: 'TikTok', Icon: TikTokIcon },
  youtube: { label: 'YouTube', Icon: YouTubeIcon },
}

export function SocialLinks({ links, className }: { links: SocialLink[]; className?: string }) {
  return (
    <ul className={cn('flex gap-1', className)} aria-label="Сошиал хуудсууд">
      {links.map(({ id, platform, url }) => {
        const { label, Icon } = SOCIAL[platform]
        return (
          <li key={id ?? url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex size-11 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              <Icon className="size-5" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
