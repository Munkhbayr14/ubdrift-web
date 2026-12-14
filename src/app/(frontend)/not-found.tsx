import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { MessageScreen } from '@/components/ui/MessageScreen'

export default function NotFound() {
  return (
    <MessageScreen
      title="Хуудас олдсонгүй"
      description="Холбоос буруу эсвэл хуудас устсан байж магадгүй."
      actions={
        <>
          <Link href="/cars" className={buttonClasses({ size: 'lg' })}>
            Машинууд үзэх
          </Link>
          <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            Нүүр хуудас
          </Link>
        </>
      }
    />
  )
}
