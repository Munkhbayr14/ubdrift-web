import { crc32, deflateSync } from 'node:zlib'

/*
 * Seed-д зориулсан ЖИШЭЭ (placeholder) зураг. Гадны сангүйгээр PNG үүсгэнэ.
 * Зөвхөн Node дээр ажиллах seed script-д ашиглана (Worker-т орохгүй).
 */

type Rgb = readonly [number, number, number]

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

function chunk(type: string, data: Buffer): Buffer {
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(typeAndData))
  return Buffer.concat([length, typeAndData, crc])
}

function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.replace('#', ''), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t)

/**
 * Өнгөт градиент суурь + диагональ accent судал бүхий зураг.
 * `color` нь бараа бүрийг ялгах өнгө.
 */
export function placeholderPng(width: number, height: number, color: string): Buffer {
  const base = hexToRgb(color)
  const dark: Rgb = [11, 12, 14]
  const accent: Rgb = [198, 255, 61]
  const stripe = Math.round(width * 0.06)

  // Мөр бүр: filter byte (0) + RGB пикселүүд
  const raw = Buffer.alloc((width * 3 + 1) * height)
  let offset = 0
  for (let y = 0; y < height; y++) {
    raw[offset++] = 0
    for (let x = 0; x < width; x++) {
      const t = Math.min(1, (x / width) * 0.4 + (y / height) * 0.8)
      let pixel: Rgb = [
        mix(base[0], dark[0], t),
        mix(base[1], dark[1], t),
        mix(base[2], dark[2], t),
      ]
      const diagonal = x - y * (width / height) * 0.6 - width * 0.35
      if (diagonal > 0 && diagonal < stripe) pixel = accent
      else if (diagonal >= stripe && diagonal < stripe * 1.5) pixel = dark
      raw[offset++] = pixel[0]
      raw[offset++] = pixel[1]
      raw[offset++] = pixel[2]
    }
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8 // bit depth
  header[9] = 2 // RGB
  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
