import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CATEGORIES,
  type CategoryData,
  type DetailedTreatment,
} from '../data/categories'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { Screen } from './Screen'
import { useTreatmentQuickView } from './TreatmentQuickView'

type Slug = CategoryData['slug']

const CATEGORY_ORDER: Slug[] = ['laser', 'skin', 'hair', 'cosmetic']

const PHOTO: Record<Slug, { name: string; position: string }> = {
  laser: { name: 'laser', position: '50% 35%' },
  skin: { name: 'skin-treat', position: '75% 25%' },
  hair: { name: 'hair', position: '50% 35%' },
  cosmetic: { name: 'cosmetic', position: '50% 40%' },
}

function Plus() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
    </svg>
  )
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  )
}

function PanelPhoto({ slug, size }: { slug: Slug; size: 800 | 1440 }) {
  const p = PHOTO[slug]
  return (
    <>
      <picture>
        <source type="image/avif" srcSet={`/photos/${p.name}-${size}.avif`} />
        <img
          src={`/photos/${p.name}-${size}.webp`}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: p.position }}
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] via-[var(--color-ink)]/60 to-[var(--color-ink)]/15"
      />
    </>
  )
}

export function WhatWeTreatScreen() {
  const { openQuickView } = useTreatmentQuickView()
  const [activeSlug, setActiveSlug] = useState<Slug>('laser')

  const pinRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)

  const open = (slug: Slug, t: DetailedTreatment, el: HTMLElement) =>
    openQuickView(slug, t, el)

  // Phones: pin this screen and turn normal vertical scrolling into a
  // sideways glide through the four panels. With reduced motion the
  // panels stay a plain swipeable row instead.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const pin = pinRef.current
          const view = viewRef.current
          const track = trackRef.current
          const bar = barRef.current
          if (!pin || !view || !track || !bar) return

          view.style.overflowX = 'hidden'
          view.style.scrollSnapType = 'none'
          const distance = () => Math.max(0, track.scrollWidth - view.clientWidth)

          gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pin,
              start: 'top top',
              end: () => `+=${distance() * 1.15}`,
              pin: true,
              scrub: true,
              anticipatePin: 1,
              snap: {
                snapTo: 1 / 3,
                duration: { min: 0.15, max: 0.4 },
                delay: 0.05,
                ease: 'power1.inOut',
              },
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                gsap.set(bar, { scaleX: Math.max(0.02, self.progress) })
              },
            },
          })

          return () => {
            view.style.overflowX = ''
            view.style.scrollSnapType = ''
            gsap.set(track, { clearProps: 'transform' })
          }
        },
      )
      // Heights settle once photos and fonts load
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener('load', refresh)
      document.fonts?.ready.then(refresh)
      return () => {
        window.removeEventListener('load', refresh)
        mm.revert()
      }
    },
    { scope: pinRef },
  )

  const renderList = (
    slug: Slug,
    treatments: DetailedTreatment[],
    visible: boolean,
    compact = false,
  ) => (
    <ul
      className={`border-t border-[var(--hairline-light)] ${treatments.length > 4 ? 'grid grid-cols-2 gap-x-4' : ''
        } ${visible ? '' : 'pointer-events-none'}`}
    >
      {treatments.map((t) => (
        <li key={t.id} className="border-b border-[var(--hairline-light)]">
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={(e) => open(slug, t, e.currentTarget)}
            className={`w-full ${compact ? 'min-h-[40px]' : 'min-h-[40px]'
              } py-1.5 flex items-center justify-between gap-2 text-left text-base cursor-pointer hover:text-[var(--color-apricot)] focus-visible:text-[var(--color-apricot)]`}
          >
            <span>{t.name}</span>
            <Plus />
          </button>
        </li>
      ))}
    </ul>
  )

  const countLabel = (n: number) => `${n} ${n === 1 ? 'treatment' : 'treatments'}`

  return (
    <div className="relative">
      <div ref={pinRef}>
        <Screen
          id="what-we-treat"
          theme="light"
          hairlineTop
          ariaLabel="What we treat"
        >
          <div className="flex items-end justify-between gap-6 hairline-b pb-3">
            <div>
              <h2
                className="font-display leading-[1.02]"
                style={{ fontSize: 'clamp(1.6rem, 2.2vw + 1.2vh, 3.1rem)' }}
              >
                What we treat
              </h2>
              <p className="mt-1 text-base opacity-80">
                Choose any treatment to see what it involves.
              </p>
            </div>
            <Link
              to="/laser"
              className="hidden md:inline-flex items-center gap-2.5 min-h-[48px] px-6 rounded-full border border-[var(--color-clay)] text-base text-[var(--color-clay)] transition-colors duration-200 hover:bg-[var(--color-clay)] hover:text-[var(--color-porcelain)]"
            >
              Open the full guide
              <Arrow />
            </Link>
          </div>

          {/* Desktop: panels that widen on hover or keyboard focus */}
          <div className="hidden flex-1 min-h-0 mt-3 mb-2">
            {CATEGORY_ORDER.map((slug) => {
              const cat = CATEGORIES[slug]
              const on = activeSlug === slug
              return (
                <section
                  key={slug}
                  aria-label={cat.title}
                  onMouseEnter={() => setActiveSlug(slug)}
                  onFocus={() => setActiveSlug(slug)}
                  className="relative overflow-hidden rounded-[4px] bg-[var(--color-ink)] text-[var(--color-porcelain)] transition-[flex-grow] duration-700 ease-out min-w-0"
                  style={{ flexGrow: on ? 3.2 : 1, flexBasis: 0 }}
                >
                  <PanelPhoto slug={slug} size={1440} />
                  <div className="absolute inset-0 p-6 flex flex-col justify-end min-h-0">
                    <p className="font-display text-[var(--color-apricot)] text-[2rem] leading-none">
                      {cat.chapter}
                    </p>
                    <h3 className="font-display text-[clamp(1.8rem,2.4vw,3rem)] leading-tight mt-1">
                      <Link to={cat.route} className="hover:text-[var(--color-apricot)] transition-colors duration-200">
                        {cat.title}
                      </Link>
                    </h3>
                    <p className="text-base opacity-80">{countLabel(cat.treatments.length)}</p>
                    <div
                      className={`mt-4 transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'
                        }`}
                      style={{ maxHeight: on ? '60%' : 0, overflow: 'hidden' }}
                    >
                      {renderList(slug, cat.treatments, on)}
                    </div>
                  </div>
                </section>
              )
            })}
          </div>

          {/* Same panels, driven sideways by normal scrolling */}
          <div className="flex flex-col flex-1 min-h-0 gap-2 mt-3">
            <div
              ref={viewRef}
              className="flex-1 min-h-0 overflow-x-auto snap-x snap-mandatory"
              style={{
                scrollbarWidth: 'none',
                marginLeft: 'calc(var(--space-gutter-x) * -1)',
                marginRight: 'calc(var(--space-gutter-x) * -1)',
              }}
            >
              <div
                ref={trackRef}
                className="flex gap-3 h-full will-change-transform"
                style={{
                  paddingLeft: 'var(--space-gutter-x)',
                  paddingRight: 'var(--space-gutter-x)',
                  width: 'max-content',
                }}
              >
                {CATEGORY_ORDER.map((slug) => {
                  const cat = CATEGORIES[slug]
                  return (
                    <section
                      key={slug}
                      aria-label={cat.title}
                      style={
                        cat.treatments.length > 4
                          ? { width: 'min(80vw, 30rem)', maxWidth: 'none' }
                          : undefined
                      }
                      className="relative h-full w-[78vw] md:w-[34vw] max-w-[22rem] md:max-w-[34rem] shrink-0 snap-start overflow-hidden rounded-[4px] bg-[var(--color-ink)] text-[var(--color-porcelain)]"
                    >
                      <PanelPhoto slug={slug} size={800} />
                      <div className="absolute inset-0 p-5 flex flex-col justify-end min-h-0">
                        <p className="font-display text-[var(--color-apricot)] text-[1.75rem] leading-none">
                          {cat.chapter}
                        </p>
                        <h3 className="font-display text-[2rem] leading-tight mt-1">
                          <Link to={cat.route}>{cat.title}</Link>
                        </h3>
                        <p className="text-base opacity-80 mb-3">
                          {countLabel(cat.treatments.length)}
                        </p>
                        {renderList(slug, cat.treatments, true, true)}
                      </div>
                    </section>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 text-base opacity-80">
              <span className="relative flex-1 h-px bg-[var(--hairline-dark)]">
                <span
                  ref={barRef}
                  className="absolute inset-y-[-1px] left-0 right-0 h-[3px] bg-[var(--color-clay)] origin-left"
                  style={{ transform: 'scaleX(0.02)' }}
                />
              </span>
              <span>Keep scrolling</span>
            </div>
          </div>

          <div className="hairline-t pt-2 flex items-center justify-end text-base opacity-80">
            <span>Akola</span>
          </div>
        </Screen>
      </div>
    </div>
  )
}
