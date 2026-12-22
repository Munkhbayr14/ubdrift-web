'use client'

import { useEffect } from 'react'

const RETRY_MS = 100
const MAX_TRIES = 50

/**
 * Харагдахгүй талбар: хуудасны хаягт #field-… байвал тэр хэсэг рүү гүйлгэнэ. Payload талбаруудыг
 * хуудас нээгдсэний дараа зурдаг тул хөтчийн өөрийн гүйлгэлт хэсгээ олдоггүй: гартал нь хүлээнэ.
 */
export function ScrollToHashField() {
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    let tries = 0
    const timer = setInterval(() => {
      const target = document.getElementById(id)
      target?.scrollIntoView()
      if (target || ++tries >= MAX_TRIES) clearInterval(timer)
    }, RETRY_MS)
    return () => clearInterval(timer)
  }, [])
  return null
}
