import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { MessageScreen } from '@/components/ui/MessageScreen'

export default function CarNotFound() {
  return (
    <MessageScreen
      title="Машин олдсонгүй"
      description="Энэ машин зарагдаж дууссан эсвэл холбоос буруу байж магадгүй."
      actions={
        <Link href="/cars" className={buttonClasses({ size: 'lg' })}>
          Бүх машиныг үзэх
        </Link>
      }
    />
  )
}
