import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import {
  buildTreatmentWhatsAppUrl,
  CATEGORIES,
  type CategoryData,
  type DetailedTreatment,
} from '../data/categories'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { useSmoothScroll } from './SmoothScrollProvider'

interface QuickViewState {
  category: CategoryData
  treatment: DetailedTreatment
  triggerEl: HTMLElement | null
}

interface QuickViewContextValue {
  openQuickView: (
    slug: CategoryData['slug'],
    treatment: DetailedTreatment,
    triggerEl?: HTMLElement | null,
  ) => void
}

const QuickViewContext = createContext<QuickViewContextValue>({
  openQuickView: () => {},
})

export function useTreatmentQuickView() {
  return useContext(QuickViewContext)
}

/** Photo shown beside each category's treatments (files live in /public/photos) */
const CATEGORY_PHOTO: Record<
  CategoryData['slug'],
  { name: string; position: string }
> = {
  laser: { name: 'laser-chapter', position: '50% 40%' },
  skin: { name: 'skin-treat', position: '72% 30%' },
  hair: { name: 'hair-chapter', position: '50% 35%' },
  cosmetic: { name: 'cosmetic', position: '50% 40%' },
}

const EASE_OUT = 'expo.out'
const EASE_IN_OUT = 'power2.inOut'

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  )
}

function ArrowIcon({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d={dir === 'left' ? 'M11 3L5 9l6 6' : 'M7 3l6 6-6 6'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 01-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24s-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z" />
    </svg>
  )
}

export function TreatmentQuickViewProvider({
  children,
}: {
  children: ReactNode
}) {
  const [state, setState] = useState<QuickViewState | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const closingRef = useRef(false)
  const [tab, setTab] = useState(0)
  const wasOpenRef = useRef(false)
  const { lenis } = useSmoothScroll()

  const finishClose = useCallback(() => {
    closingRef.current = false
    setState((prev) => {
      const trigger = prev?.triggerEl
      requestAnimationFrame(() => trigger?.focus())
      return null
    })
  }, [])

  const closeQuickView = useCallback(() => {
    if (closingRef.current) return
    const panel = panelRef.current
    const backdrop = backdropRef.current
    if (!panel || prefersReducedMotion()) {
      finishClose()
      return
    }
    closingRef.current = true
    const isDesktop = window.innerWidth >= 768
    gsap.to(backdrop, { opacity: 0, duration: 0.3, ease: EASE_IN_OUT })
    gsap.to(panel, {
      ...(isDesktop ? { y: 24, scale: 0.985 } : { yPercent: 100 }),
      opacity: isDesktop ? 0 : 1,
      duration: 0.35,
      ease: EASE_IN_OUT,
      onComplete: finishClose,
    })
  }, [finishClose])

  const openQuickView = useCallback(
    (
      slug: CategoryData['slug'],
      treatment: DetailedTreatment,
      triggerEl?: HTMLElement | null,
    ) => {
      closingRef.current = false
      setTab(0)
      setState({
        category: CATEGORIES[slug],
        treatment,
        triggerEl: triggerEl ?? (document.activeElement as HTMLElement | null),
      })
    },
    [],
  )

  const goTo = useCallback((step: 1 | -1) => {
    setTab(0)
    setState((prev) => {
      if (!prev) return prev
      const list = prev.category.treatments
      const i = list.findIndex((t) => t.id === prev.treatment.id)
      const next = list[(i + step + list.length) % list.length]
      return { ...prev, treatment: next }
    })
  }, [])

  const isOpen = state !== null

  // Entrance animation (runs once per open)
  useLayoutEffect(() => {
    if (!isOpen || wasOpenRef.current) return
    wasOpenRef.current = true
    const panel = panelRef.current
    const backdrop = backdropRef.current
    if (!panel || prefersReducedMotion()) return
    const isDesktop = window.innerWidth >= 768
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: EASE_IN_OUT })
    gsap.fromTo(
      panel,
      isDesktop ? { y: 32, opacity: 0, scale: 0.985 } : { yPercent: 100 },
      { y: 0, yPercent: 0, scale: 1, opacity: 1, duration: 0.7, ease: EASE_OUT },
    )
    const items = panel.querySelectorAll('[data-qv-rise]')
    gsap.fromTo(
      items,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: EASE_OUT, stagger: 0.06, delay: 0.18 },
    )
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) wasOpenRef.current = false
  }, [isOpen])

  // Crossfade the right-hand content when stepping between treatments
  const treatmentId = state?.treatment.id
  const firstRenderRef = useRef(true)
  useLayoutEffect(() => {
    if (!treatmentId) {
      firstRenderRef.current = true
      return
    }
    if (firstRenderRef.current) {
      firstRenderRef.current = false
      return
    }
    scrollRef.current?.scrollTo({ top: 0 })
    if (prefersReducedMotion() || !bodyRef.current) return
    gsap.fromTo(
      bodyRef.current.children,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: EASE_OUT, stagger: 0.05 },
    )
  }, [treatmentId])

  // Pause smooth scroll, lock page scroll, trap focus, keyboard controls
  useEffect(() => {
    if (!isOpen) {
      lenis?.start()
      return
    }
    lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    requestAnimationFrame(() => closeBtnRef.current?.focus())

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeQuickView()
        return
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const t = e.target as HTMLElement | null
        if (t && /input|textarea|select/i.test(t.tagName)) return
        goTo(e.key === 'ArrowRight' ? 1 : -1)
        return
      }
      const panel = dialogRef.current
      if (e.key === 'Tab' && panel) {
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      lenis?.start()
    }
  }, [isOpen, lenis, closeQuickView, goTo])

  const cat = state?.category
  const t = state?.treatment
  const list = cat?.treatments ?? []
  const index = t ? list.findIndex((x) => x.id === t.id) : 0
  const photo = cat ? CATEGORY_PHOTO[cat.slug] : null
  const multiple = list.length > 1

  const sections: { label: string; text: string }[] = t
    ? [
        { label: 'What it is', text: t.whatItIs },
        { label: 'Who may consider it', text: t.whoMayConsider },
        { label: 'What happens in a session', text: t.whatHappensInSession },
      ]
    : []

  return (
    <QuickViewContext.Provider value={{ openQuickView }}>
      {children}

      {state && cat && t && photo ? (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          {/* Backdrop */}
          <div
            ref={backdropRef}
            onClick={closeQuickView}
            className="absolute inset-0 bg-[var(--color-ink)]/70"
          />

          {/* Panel: two-column dialog on desktop, bottom sheet on mobile */}
          <div
            ref={panelRef}
            className="relative w-full md:w-[min(1180px,100%)] h-[92svh] md:h-auto md:min-h-[540px] md:max-h-[calc(100svh-2rem)] grid grid-rows-[clamp(11rem,28svh,17rem)_1fr] md:grid-rows-1 md:grid-cols-[4fr_8fr] overflow-hidden bg-[var(--color-porcelain)] text-[var(--color-ink)] rounded-t-[20px] md:rounded-[6px] shadow-[0_40px_120px_-30px_rgba(35,20,25,0.7)] will-change-transform"
          >
            {/* Visual column */}
            <div className="relative overflow-hidden bg-[var(--color-ink)] text-[var(--color-porcelain)]">
              <picture>
                <source
                  type="image/avif"
                  srcSet={`/photos/${photo.name}-800.avif 800w, /photos/${photo.name}-1440.avif 1440w`}
                  sizes="(max-width: 767px) 100vw, 430px"
                />
                <source
                  type="image/webp"
                  srcSet={`/photos/${photo.name}-800.webp 800w, /photos/${photo.name}-1440.webp 1440w`}
                  sizes="(max-width: 767px) 100vw, 430px"
                />
                <img
                  src={`/photos/${photo.name}-800.webp`}
                  alt=""
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ objectPosition: photo.position }}
                />
              </picture>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] via-[var(--color-ink)]/45 to-[var(--color-ink)]/10 md:via-[var(--color-ink)]/35"
              />

              {/* Mobile drag-handle cue */}
              <span
                aria-hidden="true"
                className="md:hidden absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-[var(--color-porcelain)]/55"
              />

              {/* Mobile close, over photo */}
              <button
                type="button"
                onClick={closeQuickView}
                aria-label="Close treatment details"
                className="md:hidden absolute top-4 right-4 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[var(--color-ink)]/75 text-[var(--color-porcelain)] border border-[var(--hairline-light)] cursor-pointer"
              >
                <CloseIcon />
              </button>

              <div className="absolute inset-x-0 bottom-0 p-5 md:p-9 flex md:flex-col md:justify-end md:h-full items-end md:items-start justify-between gap-4">
                <div data-qv-rise>
                  <p
                    className="font-display leading-none text-[var(--color-apricot)] text-[2.75rem] md:text-[6.5rem]"
                    aria-hidden="true"
                  >
                    {cat.chapter}
                  </p>
                  <p className="mt-1.5 md:mt-3 text-base md:text-lg">
                    <span className="sr-only">Chapter {cat.chapter}: </span>
                    {cat.title}
                  </p>
                </div>

                {multiple ? (
                  <div
                    data-qv-rise
                    className="flex items-center gap-3 md:mt-10 md:pt-5 md:border-t md:border-[var(--hairline-light)] md:w-full"
                  >
                    <button
                      type="button"
                      onClick={() => goTo(-1)}
                      aria-label="Previous treatment"
                      className="w-11 h-11 flex items-center justify-center rounded-full border border-[var(--hairline-light)] hover:bg-[var(--color-porcelain)] hover:text-[var(--color-ink)] transition-colors duration-200 cursor-pointer"
                    >
                      <ArrowIcon dir="left" />
                    </button>
                    <span
                      className="text-base tabular-nums min-w-[4.5rem] text-center"
                      aria-live="polite"
                    >
                      {index + 1} of {list.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => goTo(1)}
                      aria-label="Next treatment"
                      className="w-11 h-11 flex items-center justify-center rounded-full border border-[var(--hairline-light)] hover:bg-[var(--color-porcelain)] hover:text-[var(--color-ink)] transition-colors duration-200 cursor-pointer"
                    >
                      <ArrowIcon dir="right" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Content column */}
            <div className="min-h-0 flex flex-col">
              {/* Desktop close */}
              <div className="hidden md:flex items-center justify-between px-12 pt-7 pb-0">
                <p className="text-base text-[var(--color-clay)] font-medium">
                  {cat.title} treatments
                </p>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeQuickView}
                  aria-label="Close treatment details"
                  className="w-11 h-11 flex items-center justify-center rounded-full border border-[var(--hairline-dark)] hover:bg-[var(--color-ink)] hover:text-[var(--color-porcelain)] hover:border-[var(--color-ink)] transition-colors duration-200 cursor-pointer"
                >
                  <CloseIcon />
                </button>
              </div>

              <div
                ref={scrollRef}
                data-lenis-prevent=""
                className="flex-1 min-h-0 overflow-visible px-6 md:px-12 pt-6 md:pt-3 pb-4"
              >
                <div ref={bodyRef}>
                  <h3
                    id="quick-view-title"
                    className="font-display leading-[1.05] text-[1.6rem] md:text-[clamp(1.9rem,1.2vw+1.9vh+1rem,3.1rem)]"
                  >
                    {t.name}
                  </h3>
                  <p className="mt-4 text-[1.125rem] md:text-lg leading-relaxed max-w-[52ch] text-[var(--color-ink)]/80">
                    {t.shortDescription}
                  </p>

                  <dl className="hidden md:block mt-5 border-t border-[var(--hairline-dark)]">
                    {sections.map((s) => (
                      <div
                        key={s.label}
                        className="grid md:grid-cols-[10.5rem_1fr] gap-x-8 gap-y-1.5 py-3 border-b border-[var(--hairline-dark)]"
                      >
                        <dt className="text-base font-semibold text-[var(--color-clay)]">
                          {s.label}
                        </dt>
                        <dd className="text-base leading-[1.55]">
                          {s.text}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Mobile: tabs, one section at a time, no scrolling */}
                  <div className="md:hidden mt-5 border-t border-[var(--hairline-dark)]">
                    <div role="tablist" aria-label="Treatment details" className="flex gap-1 pt-3">
                      {sections.map((s, i) => (
                        <button
                          key={s.label}
                          type="button"
                          role="tab"
                          aria-selected={tab === i}
                          onClick={() => setTab(i)}
                          className={`flex-1 min-h-[44px] px-2 text-[0.9rem] font-medium leading-tight rounded-full border transition-colors duration-200 ${
                            tab === i
                              ? 'bg-[var(--color-clay)] text-[var(--color-porcelain)] border-[var(--color-clay)]'
                              : 'border-[var(--hairline-dark)] text-[var(--color-ink)]'
                          }`}
                        >
                          {s.label.replace('What happens in a session', 'In a session').replace('Who may consider it', 'Who for')}
                        </button>
                      ))}
                    </div>
                    <p role="tabpanel" className="pt-4 text-[1.0625rem] leading-[1.7]">
                      {sections[tab]?.text}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action bar */}
              <div className="shrink-0 border-t border-[var(--hairline-dark)] bg-[var(--color-porcelain)] px-6 md:px-12 py-4 md:py-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <Link
                  to={`${cat.route}#treatment-${t.id}`}
                  onClick={closeQuickView}
                  className="inline-flex items-center gap-2 min-h-[44px] text-base font-medium underline underline-offset-[6px] decoration-[var(--color-clay)] decoration-1 hover:text-[var(--color-clay)] order-2 md:order-1"
                >
                  Read the full guide
                </Link>
                <a
                  href={buildTreatmentWhatsAppUrl(t.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 min-h-[52px] w-full md:w-auto px-7 text-base font-medium rounded-full bg-[var(--color-clay)] text-[var(--color-porcelain)] hover:bg-[var(--color-ink)] transition-colors duration-200 order-1 md:order-2"
                >
                  <WhatsAppIcon />
                  Enquire on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </QuickViewContext.Provider>
  )
}
