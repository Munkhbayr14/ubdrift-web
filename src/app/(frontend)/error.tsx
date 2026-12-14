'use client'

import Link from 'next/link'

import { Button, buttonClasses } from '@/components/ui/Button'
import { MessageScreen } from '@/components/ui/MessageScreen'

/** Хуудас ачаалах үеийн алдаа. Header, footer, сагс хэвээр ажиллана. Алдааг сервер log-д бичсэн. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <MessageScreen
      title="Алдаа гарлаа"
      description="Хуудсыг ачаалж чадсангүй. Сагс, захиалга тань хэвээр байгаа. Дахин оролдоно уу."
      actions={
        <>
          <Button size="lg" onClick={reset}>
            Дахин оролдох
          </Button>
          <Link href="/" className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            Нүүр хуудас
          </Link>
        </>
      }
    />
  )
}
