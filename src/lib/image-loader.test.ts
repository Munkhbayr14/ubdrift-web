import { describe, expect, it } from 'vitest'

import { imageSrcSet, resizedImageUrl } from './image-loader'

describe('resizedImageUrl', () => {
  it('media зургийг тухайн өргөний хувилбар руу чиглүүлнэ', () => {
    expect(resizedImageUrl('/api/media/file/car-1.webp', 480)).toBe('/img/480/car-1.webp')
  })

  it('бүтэн хэмжээ, SVG, бусад URL-ийг хөндөхгүй', () => {
    expect(resizedImageUrl('/api/media/file/car.webp', 1920)).toBe('/api/media/file/car.webp')
    expect(resizedImageUrl('/api/media/file/logo.svg', 320)).toBe('/api/media/file/logo.svg')
    expect(resizedImageUrl('/og.png', 320)).toBe('/og.png')
  })

  it('srcset-д бүх өргөн орно', () => {
    const srcSet = imageSrcSet('/api/media/file/a.webp')
    expect(srcSet).toContain('/img/320/a.webp 320w')
    expect(srcSet).toContain('/api/media/file/a.webp 1920w')
  })
})
