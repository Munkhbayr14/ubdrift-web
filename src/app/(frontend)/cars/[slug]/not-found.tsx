import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'

export default function CarNotFound() {
  return (
    <Container className="py-section">
      <EmptyState
        title="Машин олдсонгүй"
        description="Энэ машин зарагдаж дууссан эсвэл холбоос буруу байж магадгүй."
        action={
          <Link href="/cars" className={buttonClasses()}>
            Бүх машиныг үзэх
          </Link>
        }
      />
    </Container>
  )
}
