import { notFound } from 'next/navigation'

/** Танигдаагүй бүх URL: Next-ийн англи 404-ийн оронд дэлгүүрийн 404 хуудас харагдана. */
export default function UnknownPage() {
  notFound()
}
