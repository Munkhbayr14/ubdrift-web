'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { buttonClasses } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import type { HeroSlide } from '@/lib/home'
import { imageSrcSet, resizedImageUrl } from '@/lib/image-loader'
import { snapTrackClasses, useSnapTrack } from '@/lib/use-snap-track'

/** Гар утасны медиа ашиглах өргөн (Tailwind md-ээс доош) */
const MOBILE_QUERY = '(max-width: 47.99rem)'
const DESKTOP_QUERY = '(min-width: 48rem)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

// Цайвар зураг дээр ч харагдахын тулд өөрийн бараан суурьтай
const controlClasses =
  'flex size-11 items-center justify-center rounded-md bg-black/50 text-fg transition-colors hover:bg-black/75'

/**
 * Нүүрний баннер. Нэг бол статик; олон бол swipe + автомат carousel.
 * Автомат шилжилтийг идэвхтэй зураасны CSS animation дуусахад (animationend) хийдэг:
 * tab нуугдах, pause дарах, дээр нь hover/focus хийхэд animation-тай хамт зогсоно.
 */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const { active, onScroll, goTo } = useSnapTrack(trackRef, slides.length)
  const [paused, setPaused] = useState(false)
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  )
  const playing = !paused && !reducedMotion
  const isCarousel = slides.length > 1
  const hasMotion = isCarousel || slides.some((slide) => slide.type === 'video')

  // Зөвхөн харагдаж буй слайдын видео тоглоно
  useEffect(() => {
    trackRef.current?.querySelectorAll('video').forEach((video) => {
      if (playing && Number(video.dataset.index) === active) {
        // Хөтөч autoplay-г хориглосон бол poster харагдсаар байна
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    })
  }, [active, playing])

  return (
    <section
      data-theme="dark"
      aria-label="Онцлох мэдээ"
      aria-roledescription={isCarousel ? 'carousel' : undefined}
      // Том дэлгэцэд хөвдөг header-ийн доогуур орно (Header.tsx)
      className="group/hero relative bg-bg lg:-mt-19 text-fg"
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        className={cn(snapTrackClasses, 'h-[min(70svh,36rem)] md:h-[min(80svh,46rem)]')}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            role={isCarousel ? 'group' : undefined}
            aria-roledescription={isCarousel ? 'slide' : undefined}
            aria-label={isCarousel ? `${index + 1} / ${slides.length}` : undefined}
            // Харагдахгүй слайдын товч руу Tab-аар орохгүй
            inert={index !== active}
            className="relative h-full overflow-hidden"
          >
            <SlideMedia slide={slide} index={index} />
            {/* Ямар ч зураг дээр текст уншигдана: утсанд жигд, том дэлгэцэд доод, зүүн тал бараан */}
            <div
              aria-hidden="true"
              className="absolute inset-0 max-md:bg-black/55 md:bg-linear-to-tr md:from-black/85 md:via-black/30 md:to-transparent"
            />
            <Container
              className={cn(
                // Утсанд босоо тэнхлэгийн голд, том дэлгэцэд доод талд
                'absolute inset-x-0 bottom-0 max-md:top-0 max-md:flex max-md:flex-col max-md:items-start max-md:justify-center md:pt-10',
                hasMotion ? 'max-md:py-16 md:pb-24' : 'md:pb-14',
              )}
            >
              <h2 className="max-w-[14ch] font-display text-display font-bold text-balance">
                {slide.heading}
              </h2>
              {slide.subheading ? (
                <p className="mt-3 max-w-md text-base text-pretty md:mt-4 md:text-lg md:text-fg/85">
                  {slide.subheading}
                </p>
              ) : null}
              {slide.cta ? (
                <Link
                  href={slide.cta.href}
                  className={buttonClasses({ size: 'lg', className: 'mt-5 md:mt-7' })}
                >
                  {slide.cta.label}
                </Link>
              ) : null}
            </Container>
          </div>
        ))}
      </div>

      {hasMotion ? (
        <Container className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center gap-2 md:bottom-6 [&>*]:pointer-events-auto">
          {isCarousel ? (
            <ul className="-ml-1 flex gap-1">
              {slides.map((slide, index) => (
                <li key={slide.id}>
                  <button
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`${index + 1}-р баннер: ${slide.heading}`}
                    aria-current={index === active ? 'true' : undefined}
                    className="group/dot flex h-11 items-center px-1"
                  >
                    {/* Дрифтийн налуу: зураас бүр хазайсан */}
                    <span
                      className={cn(
                        'block h-1.5 -skew-x-[24deg] overflow-hidden bg-fg/35 transition-[width,background-color] group-hover/dot:bg-fg/60',
                        index === active ? 'w-14' : 'w-6',
                      )}
                    >
                      {index === active ? (
                        <span
                          // Слайд солигдох бүрт animation эхнээсээ эхэлнэ
                          key={active}
                          onAnimationEnd={() => goTo((active + 1) % slides.length)}
                          className={cn(
                            'block h-full origin-left bg-accent',
                            !reducedMotion &&
                              'animate-hero-progress group-focus-within/hero:[animation-play-state:paused] group-hover/hero:[animation-play-state:paused]',
                          )}
                          style={paused ? { animationPlayState: 'paused' } : undefined}
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="ml-auto flex gap-1">
            {!reducedMotion ? (
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? 'Хөдөлгөөнийг үргэлжлүүлэх' : 'Хөдөлгөөнийг зогсоох'}
                className={controlClasses}
              >
                {paused ? <PlayIcon className="size-5" /> : <PauseIcon className="size-5" />}
              </button>
            ) : null}
            {isCarousel ? (
              <>
                <button
                  type="button"
                  onClick={() => goTo((active - 1 + slides.length) % slides.length)}
                  aria-label="Өмнөх баннер"
                  className={cn(controlClasses, 'max-md:hidden')}
                >
                  <ChevronLeftIcon className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo((active + 1) % slides.length)}
                  aria-label="Дараагийн баннер"
                  className={cn(controlClasses, 'max-md:hidden')}
                >
                  <ChevronRightIcon className="size-5" />
                </button>
              </>
            ) : null}
          </div>
        </Container>
      ) : null}
    </section>
  )
}

const mediaClasses = 'absolute inset-0 size-full object-cover'

function SlideMedia({ slide, index }: { slide: HeroSlide; index: number }) {
  if (slide.type === 'video') {
    return (
      <video
        data-index={index}
        muted
        loop
        playsInline
        preload={index === 0 ? 'metadata' : 'none'}
        poster={slide.poster ? resizedImageUrl(slide.poster, 1080) : undefined}
        aria-hidden="true"
        className={mediaClasses}
      >
        {slide.mobileVideo ? (
          <source
            src={slide.mobileVideo.url}
            type={slide.mobileVideo.mimeType}
            media={MOBILE_QUERY}
          />
        ) : null}
        {/* Гар утасны видео байхгүй бол гар утсанд poster л харагдана (дата хэмнэнэ) */}
        <source
          src={slide.video.url}
          type={slide.video.mimeType}
          media={slide.mobileVideo || slide.poster ? DESKTOP_QUERY : undefined}
        />
      </video>
    )
  }

  return (
    <picture>
      {slide.mobileImage ? (
        <source media={MOBILE_QUERY} srcSet={imageSrcSet(slide.mobileImage.url)} />
      ) : null}
      <img
        src={slide.image.url}
        srcSet={imageSrcSet(slide.image.url)}
        sizes="100vw"
        alt={slide.image.alt}
        width={slide.image.width}
        height={slide.image.height}
        // Эхний баннер LCP
        loading={index === 0 ? 'eager' : 'lazy'}
        fetchPriority={index === 0 ? 'high' : undefined}
        className={mediaClasses}
      />
    </picture>
  )
}
