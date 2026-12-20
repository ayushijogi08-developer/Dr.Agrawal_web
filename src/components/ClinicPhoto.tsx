import { useRef } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '../lib/gsap'

interface ClinicPhotoProps {
  /** Base filename in /public/photos without size/extension (e.g. "hero") */
  name: string
  alt: string
  sizes?: string
  eager?: boolean
  /** Trigger reveal immediately on mount (for above-the-fold hero) */
  animateOnMount?: boolean
  /** Disable GSAP reveal/parallax (e.g. when crossfading multiple photos) */
  disableReveal?: boolean
  /** Optional caption rendered cleanly below/at corner without covering subject */
  caption?: string
  /** CSS object-position for subject framing (e.g. "50% 35%") */
  objectPosition?: string
  className?: string
  imgClassName?: string
}

/**
 * Responsive AVIF/WebP <picture> with:
 * - clip-path wipe reveal along the beam
 * - scale 1.15 -> 1 on entry
 * - subtle 8% scroll parallax drift
 */
export function ClinicPhoto({
  name,
  alt,
  sizes = '(max-width: 767px) 100vw, 50vw',
  eager = false,
  animateOnMount = false,
  disableReveal = false,
  caption,
  objectPosition = '50% 50%',
  className = '',
  imgClassName = '',
}: ClinicPhotoProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useGSAP(
    () => {
      if (disableReveal) return
      const wrap = wrapRef.current
      const img = imgRef.current
      if (!wrap || !img) return

      if (prefersReducedMotion()) {
        gsap.set(wrap, { clipPath: 'inset(0 0% 0 0)' })
        gsap.set(img, { scale: 1, yPercent: 0 })
        return
      }

      if (animateOnMount) {
        gsap.fromTo(
          wrap,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 1.05,
            ease: MOTION_EASE.enter,
          },
        )
        gsap.fromTo(
          img,
          { scale: 1.15 },
          {
            scale: 1,
            duration: 1.2,
            ease: MOTION_EASE.enter,
          },
        )
      } else {
        gsap.fromTo(
          wrap,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.95,
            ease: MOTION_EASE.enter,
            scrollTrigger: {
              trigger: wrap,
              start: 'top 80%',
              once: true,
            },
          },
        )
        gsap.fromTo(
          img,
          { scale: 1.15 },
          {
            scale: 1,
            duration: 1.1,
            ease: MOTION_EASE.enter,
            scrollTrigger: {
              trigger: wrap,
              start: 'top 80%',
              once: true,
            },
          },
        )
      }

      // 8% scroll parallax drift (-4% to +4%)
      const mm = gsap.matchMedia()
      mm.add('(min-height: 560px)', () => {
        gsap.fromTo(
          img,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })

      return () => mm.revert()
    },
    { scope: wrapRef, dependencies: [animateOnMount, disableReveal, name] },
  )

  return (
    <figure className={`flex flex-col ${className}`}>
      <div ref={wrapRef} className="relative overflow-hidden flex-1 min-h-0">
        <picture className="block w-full h-full">
          <source
            type="image/avif"
            srcSet={`/photos/${name}-800.avif?v=2 800w, /photos/${name}-1440.avif?v=2 1440w`}
            sizes={sizes}
          />
          <source
            type="image/webp"
            srcSet={`/photos/${name}-800.webp?v=2 800w, /photos/${name}-1440.webp?v=2 1440w`}
            sizes={sizes}
          />
          <img
            ref={imgRef}
            src={`/photos/${name}-1440.webp?v=2`}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            style={{ objectPosition }}
            className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
          />
        </picture>
      </div>
      {caption ? (
        <figcaption className="pt-1.5 text-[0.8125rem] opacity-75 leading-none">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
