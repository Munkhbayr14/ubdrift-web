'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlayIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'

export type GallerySlide =
  | { kind: 'image'; src: string; alt: string; width: number; height: number }
  | { kind: 'video'; src: string; mimeType: string; alt: string; poster?: string }

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scroll-snap track-ийн идэвхтэй slide болон тийш гүйлгэх функц */
function useSnapTrack(trackRef: RefObject<HTMLDivElement | null>, count: number) {
  const [active, setActive] = useState(0)

  const onScroll = () => {
    const track = trackRef.current
    if (!track || track.clientWidth === 0) return
    setActive(Math.min(count - 1, Math.round(track.scrollLeft / track.clientWidth)))
  }

  const goTo = (index: number, instant = false) => {
    const track = trackRef.current
    if (!track) return
    const target = Math.max(0, Math.min(count - 1, index))
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: instant || prefersReducedMotion() ? 'instant' : 'smooth',
    })
  }

  return { active, onScroll, goTo }
}

const trackClasses =
  'scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [&>*]:w-full [&>*]:shrink-0 [&>*]:snap-center'

const arrowClasses =
  'absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg/80 text-fg backdrop-blur transition-[opacity,background-color] hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-0'

type GalleryProps = {
  slides: GallerySlide[]
  /** Машины нэр (screen reader-ийн тайлбарт) */
  title: string
}

/**
 * Машины зураг, видео: swipe (scroll-snap), thumbnail, сум, зураг дээр дарахад lightbox.
 * Эхний зураг LCP тул шууд ачаална.
 */
export function Gallery({ slides, title }: GalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const { active, onScroll, goTo } = useSnapTrack(trackRef, slides.length)
  const [lightboxStart, setLightboxStart] = useState<number | null>(null)
  const images = slides.filter((slide) => slide.kind === 'image')

  // Өөр slide руу шилжихэд видеог зогсооно
  useEffect(() => {
    trackRef.current?.querySelectorAll('video').forEach((video) => {
      if (Number(video.dataset.index) !== active) video.pause()
    })
  }, [active])

  if (slides.length === 0) {
    return <div className="aspect-[4/3] rounded-xl bg-surface" />
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={onScroll}
          aria-roledescription="carousel"
          aria-label={`${title}: зураг, видео`}
          className={cn(trackClasses, 'aspect-[4/3] rounded-xl border border-line bg-surface')}
        >
          {slides.map((slide, index) => (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${slides.length}`}
              className="relative h-full"
            >
              {slide.kind === 'image' ? (
                <button
                  type="button"
                  onClick={() => setLightboxStart(images.indexOf(slide))}
                  className="size-full cursor-zoom-in"
                >
                  <span className="sr-only">Зургийг томруулж харах</span>
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    width={slide.width}
                    height={slide.height}
                    unoptimized
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : undefined}
                    className="size-full object-contain"
                  />
                </button>
              ) : (
                <video
                  data-index={index}
                  controls
                  playsInline
                  preload="metadata"
                  poster={slide.poster}
                  aria-label={slide.alt}
                  className="size-full bg-black object-contain"
                >
                  <source src={slide.src} type={slide.mimeType} />
                </video>
              )}
            </div>
          ))}
        </div>

        {slides.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Өмнөх"
              className={cn(arrowClasses, 'left-3 max-md:hidden')}
            >
              <ChevronLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={active === slides.length - 1}
              aria-label="Дараах"
              className={cn(arrowClasses, 'right-3 max-md:hidden')}
            >
              <ChevronRightIcon className="size-5" />
            </button>
            <p
              aria-hidden="true"
              className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-bg/80 px-2.5 py-1 text-xs font-semibold tabular-nums md:hidden"
            >
              {active + 1} / {slides.length}
            </p>
          </>
        ) : null}
      </div>

      {slides.length > 1 ? (
        <ul className="scrollbar-none mt-3 flex gap-2 overflow-x-auto p-0.5">
          {slides.map((slide, index) => (
            <li key={slide.src} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-label={slide.kind === 'video' ? 'Видео' : `Зураг ${index + 1}`}
                aria-current={index === active ? 'true' : undefined}
                className={cn(
                  'relative block size-16 overflow-hidden rounded-md border-2 bg-surface transition-colors sm:size-20',
                  index === active ? 'border-accent' : 'border-line hover:border-line-strong',
                )}
              >
                {slide.kind === 'image' || slide.poster ? (
                  <Image
                    src={slide.kind === 'image' ? slide.src : slide.poster!}
                    alt=""
                    width={160}
                    height={160}
                    unoptimized
                    // Том зурагтай ижил файл, дэлгэцийн дээд хэсэгт харагдана
                    loading="eager"
                    className="size-full object-cover"
                  />
                ) : null}
                {slide.kind === 'video' ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-bg/50">
                    <PlayIcon className="size-6" />
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {lightboxStart !== null ? (
        <Lightbox images={images} start={lightboxStart} onClose={() => setLightboxStart(null)} />
      ) : null}
    </div>
  )
}

type LightboxProps = {
  images: Extract<GallerySlide, { kind: 'image' }>[]
  start: number
  onClose: () => void
}

/** Бүтэн дэлгэцийн зураг үзэгч: native <dialog> (focus trap, Esc), сум, swipe. */
function Lightbox({ images, start, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const { active, onScroll, goTo } = useSnapTrack(trackRef, images.length)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    // showModal эхний focus авах элемент (scroll track) руу очдог тул хаах товч руу шилжүүлнэ
    closeRef.current?.focus()
    goTo(start, true)
    // Зөвхөн нээгдэх үед нэг удаа
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-label="Зураг томоор"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') goTo(active - 1)
        if (event.key === 'ArrowRight') goTo(active + 1)
      }}
      className="lightbox fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-fg"
    >
      <div ref={trackRef} onScroll={onScroll} className={cn(trackClasses, 'h-full')}>
        {images.map((image) => (
          <div key={image.src} className="flex h-full items-center justify-center p-4 sm:p-12">
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              className="max-h-full w-auto max-w-full object-contain"
            />
          </div>
        ))}
      </div>

      <p className="absolute top-5 left-5 text-sm font-semibold tabular-nums" aria-live="polite">
        {active + 1} / {images.length}
      </p>
      <button
        type="button"
        onClick={close}
        ref={closeRef}
        aria-label="Хаах"
        className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-surface-2 transition-colors hover:bg-line"
      >
        <CloseIcon className="size-5" />
      </button>
      {images.length > 1 ? (
        <>
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Өмнөх зураг"
            className={cn(arrowClasses, 'left-3 max-sm:hidden')}
          >
            <ChevronLeftIcon className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={active === images.length - 1}
            aria-label="Дараагийн зураг"
            className={cn(arrowClasses, 'right-3 max-sm:hidden')}
          >
            <ChevronRightIcon className="size-5" />
          </button>
        </>
      ) : null}
    </dialog>
  )
}
