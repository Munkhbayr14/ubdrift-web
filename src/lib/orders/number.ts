/*
 * Захиалгын дугаар: RC-YYMMDD-XXXX (огноо Asia/Ulaanbaatar).
 * XXXX — андуурагдах тэмдэгтгүй (0/O, 1/I) 32 тэмдэгтээс санамсаргүй: өдөрт ~1 сая хувилбар,
 * тул дугаарыг таах нь хэцүү (төлбөрийн/амжилтын хуудасны холбоос нь дугаар дээр суурилна).
 */

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const SUFFIX_LENGTH = 4

export const ORDER_NUMBER_PATTERN = /^RC-\d{6}-[2-9A-HJ-NP-Z]{4}$/

export function isOrderNumber(value: string): boolean {
  return ORDER_NUMBER_PATTERN.test(value)
}

export function generateOrderNumber(now: Date = new Date()): string {
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ulaanbaatar',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replaceAll('-', '')
  // 256 нь 32-т хуваагддаг тул modulo-д хазайлт үүсэхгүй
  const bytes = crypto.getRandomValues(new Uint8Array(SUFFIX_LENGTH))
  const suffix = Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')
  return `RC-${date}-${suffix}`
}
