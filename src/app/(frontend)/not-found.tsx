import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'

export default function NotFound() {
  return (
    <Container className="py-section">
      <EmptyState
        title="Хуудас олдсонгүй"
        description="Холбоос буруу эсвэл хуудас устсан байж магадгүй."
        action={
          <Link href="/" className={buttonClasses()}>
            Нүүр хуудас руу
          </Link>
        }
      />
    </Container>
  )
}
