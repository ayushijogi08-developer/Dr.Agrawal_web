import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSmoothScroll } from '../components/SmoothScrollProvider'
import {
  buildTreatmentWhatsAppUrl,
  CATEGORIES,
  type CategoryData,
} from '../data/categories'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'

type Slug = CategoryData['slug']

const ORDER: Slug[] = ['laser', 'skin', 'hair', 'cosmetic']

const PHOTO: Record<Slug, { name: string; position: string }> = {
  laser: { name: 'laser-chapter', position: '50% 40%' },
  skin: { name: 'skin-treat', position: '72% 30%' },
  hair: { name: 'hair-chapter', position: '50% 35%' },
  cosmetic: { name: 'cosmetic', position: '50% 40%' },
}

const BAR_OFFSET = 64 // height of the sticky chapter bar

function Photo({
  slug,
  sizes,
  className = '',
}: {
  slug: Slug
  sizes: string
  className?: string
}) {
  const p = PHOTO[slug]
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`/photos/${p.name}-800.avif 800w, /photos/${p.name}-1440.avif 1440w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`/photos/${p.name}-800.webp 800w, /photos/${p.name}-1440.webp 1440w`}
        sizes={sizes}
      />
      <img
        src={`/photos/${p.name}-800.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        className={`w-full h-full object-cover ${className}`}
        style={{ objectPosition: p.position }}
      />
    </picture>
  )
}

function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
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

interface CategoryDetailPageProps {
  slug: Slug
}

/**
 * One continuous treatment guide. All four chapters live on a single page;
 * /laser, /skin, /hair and /cosmetic simply open it at that chapter, so
 * nobody has to click through tabs to read everything.
 */
export function CategoryDetailPage({ slug }: CategoryDetailPageProps) {
  const { lenis } = useSmoothScroll()
  const location = useLocation()
  const rootRef = useRef<HTMLDivElement>(null)
  const [activeSlug, setActiveSlug] = useState<Slug>(slug)
  const [activeId, setActiveId] = useState('')

  const scrollToEl = useCallback(
    (el: HTMLElement, immediate = false) => {
      const y = el.getBoundingClientRect().top + window.scrollY - BAR_OFFSET
      if (lenis) {
        lenis.scrollTo(y, { immediate, duration: 1.2 })
      } else {
        window.scrollTo({
          top: y,
          behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth',
        })
      }
    },
    [lenis],
  )

  // Open at the requested chapter or treatment (route or #treatment-id).
  // Retries while the page settles (loader, images, smooth scroll start-up),
  // and stops as soon as the visitor scrolls on their own.
  useEffect(() => {
    const hashId = location.hash.replace('#treatment-', '')
    let userMoved = false
    const stop = () => {
      userMoved = true
    }
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchmove', stop, { passive: true })
    const go = (immediate: boolean) => {
      if (userMoved) return
      const el = hashId
        ? document.getElementById(`treatment-${hashId}`)
        : document.getElementById(`chapter-${slug}`)
      if (el) scrollToEl(el, immediate)
    }
    const timers = [90, 700, 1700].map((d) =>
      window.setTimeout(() => go(true), d),
    )
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, location.hash, lenis])

  // Track which chapter and treatment are in view
  useEffect(() => {
    const chapters = ORDER.map((s) =>
      document.getElementById(`chapter-${s}`),
    ).filter(Boolean) as HTMLElement[]
    const articles = Array.from(
      document.querySelectorAll<HTMLElement>('[data-treatment]'),
    )

    const chapterObs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setActiveSlug(e.target.id.replace('chapter-', '') as Slug)
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    const articleObs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setActiveId(e.target.id.replace('treatment-', ''))
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px' },
    )
    chapters.forEach((c) => chapterObs.observe(c))
    articles.forEach((a) => articleObs.observe(a))
    return () => {
      chapterObs.disconnect()
      articleObs.disconnect()
    }
  }, [])

  // Quiet entrance for each treatment as it arrives
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        )
      })
    },
    { scope: rootRef },
  )

  const goChapter = (s: Slug) => {
    const el = document.getElementById(`chapter-${s}`)
    if (el) scrollToEl(el)
  }
  const goTreatment = (id: string) => {
    const el = document.getElementById(`treatment-${id}`)
    if (el) scrollToEl(el)
  }

  return (
    <main ref={rootRef}>
      {/* Introduction + chapter index */}
      <section
        aria-label="Treatment guide"
        className="bg-[var(--color-porcelain)] text-[var(--color-ink)] min-h-[calc(100svh_-_3.5rem_-_var(--mobile-bar-h))] md:min-h-[82svh] flex flex-col justify-center"
        style={{
          paddingLeft: 'var(--space-gutter-x)',
          paddingRight: 'var(--space-gutter-x)',
          paddingTop: 'clamp(5rem, 11vh, 10rem)',
          paddingBottom: '1.5rem',
        }}
      >
        <div className="grid md:grid-cols-12 gap-y-5 md:gap-y-10 md:gap-x-16 items-center">
          <div className="md:col-span-6">
            <Link
              to="/"
              className="group hidden md:inline-flex items-center gap-2 min-h-[40px] pl-3 pr-4 text-[0.9375rem] rounded-full border border-[var(--hairline-dark)] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-porcelain)] hover:border-[var(--color-ink)] transition-colors duration-200"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
              >
                <path d="M15 9H3M8 4L3 9l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
              Back to home
            </Link>
            <h1
              className="font-display leading-[1.02] mt-3 md:mt-6"
              style={{ fontSize: 'clamp(2.75rem, 4.4vw, 4.5rem)', textWrap: 'balance' }}
            >
              The treatment guide
            </h1>
            <p className="mt-3 md:mt-5 text-base md:text-[1.0625rem] leading-[1.55] md:leading-[1.6] max-w-[44ch] text-[var(--color-ink)]/75">
              Every treatment we offer, in plain English: what it is, who may
              consider it, what happens in a session, and what to expect
              afterwards. Scroll to read it all, or jump to a chapter.
            </p>
          </div>

          <nav aria-label="Chapters" className="md:col-span-5 md:col-start-8">
            <ul className="border-t border-[var(--hairline-dark)]">
              {ORDER.map((s) => {
                const c = CATEGORIES[s]
                return (
                  <li key={s} className="border-b border-[var(--hairline-dark)]">
                    <button
                      type="button"
                      onClick={() => goChapter(s)}
                      className="group w-full flex items-center gap-5 md:gap-6 py-2.5 md:py-5 text-left cursor-pointer"
                    >
                      <span className="font-display text-[1.75rem] md:text-[2.25rem] leading-none w-14 self-start mt-1 text-[var(--color-clay)]">
                        {c.chapter}
                      </span>
                      <span className="flex-1">
                        <span className="block font-display text-[1.6rem] md:text-[1.9rem] leading-tight group-hover:text-[var(--color-clay)] transition-colors duration-200">
                          {c.title}
                        </span>
                        <span className="block text-base text-[var(--color-ink)]/70">
                          {c.treatments.length}{' '}
                          {c.treatments.length === 1 ? 'treatment' : 'treatments'}
                        </span>
                      </span>
                      <span className="w-11 h-11 rounded-full border border-[var(--hairline-dark)] flex items-center justify-center group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-porcelain)] group-hover:border-[var(--color-ink)] transition-colors duration-200">
                        <Arrow />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </section>

      {/* Sticky chapter bar: all four chapters visible at once */}
      <div
        className="sticky top-0 z-30 bg-[var(--color-porcelain)]/95 backdrop-blur-sm border-y border-[var(--hairline-dark)]"
        style={{
          paddingLeft: 'var(--space-gutter-x)',
          paddingRight: 'var(--space-gutter-x)',
        }}
      >
        <nav
          aria-label="Jump to chapter"
          className="h-14 md:h-16 grid grid-cols-4 md:flex md:items-stretch md:gap-10"
        >
          {ORDER.map((s) => {
            const c = CATEGORIES[s]
            const on = activeSlug === s
            return (
              <button
                key={s}
                type="button"
                onClick={() => goChapter(s)}
                aria-current={on ? 'true' : undefined}
                className={`relative flex items-center justify-center md:justify-start gap-2.5 text-base cursor-pointer transition-colors duration-200 ${
                  on
                    ? 'text-[var(--color-clay)] font-medium'
                    : 'text-[var(--color-ink)]/70 hover:text-[var(--color-ink)]'
                }`}
              >
                <span className="hidden md:inline tabular-nums">{c.chapter}</span>
                <span>{c.title}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--color-clay)] origin-left transition-transform duration-500 ease-out ${
                    on ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            )
          })}
        </nav>
      </div>

      {/* Chapters */}
      {ORDER.map((s) => {
        const data = CATEGORIES[s]
        const dark = data.theme === 'dark'
        const surface =
          data.surfaceClassName ??
          (dark
            ? 'bg-[var(--color-ink)] text-[var(--color-porcelain)]'
            : 'bg-[var(--color-porcelain)] text-[var(--color-ink)]')
        const line = dark
          ? 'border-[var(--hairline-light)]'
          : 'border-[var(--hairline-dark)]'
        const accent =
          s === 'cosmetic'
            ? 'text-[var(--color-porcelain)]'
            : dark
              ? 'text-[var(--color-apricot)]'
              : 'text-[var(--color-clay)]'
        const soft = dark ? 'opacity-80' : 'opacity-75'
        const btn = dark
          ? 'bg-[var(--color-porcelain)] text-[var(--color-ink)] hover:bg-[var(--color-apricot)]'
          : 'bg-[var(--color-clay)] text-[var(--color-porcelain)] hover:bg-[var(--color-ink)]'
        const panelTint = dark ? 'bg-[var(--color-ink)]/25' : 'bg-[var(--color-ink)]/[0.045]'

        return (
          <section
            key={s}
            id={`chapter-${s}`}
            aria-label={`${data.title} treatments`}
            data-screen=""
            data-screen-theme={data.theme}
            className={`${surface} scroll-mt-16 md:min-h-0 min-h-[100svh]`}
            style={{
              paddingLeft: 'var(--space-gutter-x)',
              paddingRight: 'var(--space-gutter-x)',
              paddingTop: 'clamp(2.25rem, 7vh, 7rem)',
              paddingBottom:
                s === 'cosmetic'
                  ? 'calc(1.5rem + var(--mobile-bar-h))'
                  : 'calc(clamp(2.25rem, 7vh, 7rem) + var(--mobile-bar-h))',
            }}
          >
            {/* Chapter opener */}
            <div className="grid md:grid-cols-12 gap-y-8 md:gap-x-12 items-end">
              <div className="md:col-span-7" data-reveal>
                <p
                  className="font-display leading-none opacity-90"
                  style={{ fontSize: 'clamp(2.5rem, 9vw, 9rem)' }}
                  aria-hidden="true"
                >
                  {data.chapter}
                </p>
                <h2
                  className="font-display leading-[0.98] mt-3"
                  style={{ fontSize: 'var(--text-display-xl)' }}
                >
                  <span className="sr-only">Chapter {data.chapter}: </span>
                  {data.title}
                </h2>
                <p className={`mt-6 text-lg leading-relaxed max-w-[48ch] ${soft}`}>
                  {data.intro}
                </p>
              </div>
              <div
                className="md:col-span-5 h-[34svh] md:h-[46svh] overflow-hidden rounded-[4px]"
                data-reveal
              >
                <Photo slug={s} sizes="(max-width: 767px) 100vw, 40vw" />
              </div>
            </div>

            {/* Index + treatments */}
            <div className={`mt-7 md:mt-20 pt-5 md:pt-14 border-t ${line} grid md:grid-cols-12 gap-y-8 md:gap-x-12 items-start`}>
              {/* Desktop: sticky list for this chapter */}
              <aside className="hidden md:block md:col-span-4 sticky top-24">
                <p className={`text-base font-medium ${accent} mb-4`}>
                  In this chapter
                </p>
                <ul className={`border-t ${line}`}>
                  {data.treatments.map((t, i) => {
                    const on = activeId === t.id
                    return (
                      <li key={t.id} className={`border-b ${line}`}>
                        <button
                          type="button"
                          onClick={() => goTreatment(t.id)}
                          aria-current={on ? 'true' : undefined}
                          className={`w-full flex items-baseline justify-between gap-4 py-3 text-left text-base cursor-pointer transition-opacity duration-200 ${
                            on ? `font-medium opacity-100 ${accent}` : 'opacity-65 hover:opacity-100'
                          }`}
                        >
                          <span>{t.name}</span>
                          <span className="tabular-nums shrink-0">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </aside>

              {/* Mobile: swipeable chip list */}
              <div
                className="md:hidden -mx-1 flex gap-2 overflow-x-auto pb-1"
                style={{ scrollbarWidth: 'none' }}
                aria-label={`${data.title} treatments`}
              >
                {data.treatments.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goTreatment(t.id)}
                    className={`shrink-0 min-h-[44px] px-4 rounded-full border ${line} text-base cursor-pointer`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>

              <div className="md:col-span-8">
                {data.treatments.map((t, i) => {
                  const next = data.treatments[i + 1]
                  const rows = [
                    { label: 'Who may consider it', text: t.whoMayConsider },
                    { label: 'What happens in a session', text: t.whatHappensInSession },
                  ]
                  return (
                    <article
                      key={t.id}
                      id={`treatment-${t.id}`}
                      data-treatment=""
                      className={`scroll-mt-20 py-7 md:py-14 ${
                        i === 0 ? 'pt-0 md:pt-0' : `border-t ${line}`
                      } ${i === data.treatments.length - 1 ? 'pb-0 md:pb-0' : ''}`}
                    >
                      <div data-reveal>
                        <p className={`text-base font-medium ${accent}`}>
                          {data.title} · {i + 1} of {data.treatments.length}
                        </p>
                        <h3
                          className="font-display leading-[1.05] mt-3"
                          style={{ fontSize: 'var(--text-display-lg)' }}
                        >
                          {t.name}
                        </h3>
                        <p className={`mt-5 text-lg leading-relaxed max-w-[56ch] ${soft}`}>
                          {t.shortDescription}
                        </p>

                        <dl className={`mt-8 border-t ${line}`}>
                          <div className={`grid md:grid-cols-[11rem_1fr] gap-x-8 gap-y-1.5 py-3.5 md:py-5 border-b ${line}`}>
                            <dt className={`text-base font-medium ${accent}`}>What it is</dt>
                            <dd className="text-base leading-[1.75] max-w-[62ch]">{t.whatItIs}</dd>
                          </div>
                          {rows.map((r) => (
                            <div
                              key={r.label}
                              className={`grid md:grid-cols-[11rem_1fr] gap-x-8 gap-y-1.5 py-3.5 md:py-5 border-b ${line}`}
                            >
                              <dt className={`text-base font-medium ${accent}`}>{r.label}</dt>
                              <dd className="text-base leading-[1.75] max-w-[62ch]">{r.text}</dd>
                            </div>
                          ))}
                        </dl>

                        <div className={`mt-6 rounded-[4px] p-5 md:p-6 ${panelTint}`}>
                          <p className="text-base font-medium">Side effects and aftercare</p>
                          <p className="mt-2 text-base leading-[1.75] max-w-[62ch]">
                            {t.sideEffectsAndAftercare}
                          </p>
                        </div>

                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                          <a
                            href={buildTreatmentWhatsAppUrl(t.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 rounded-full text-base font-medium transition-colors duration-200 ${btn}`}
                          >
                            <WhatsAppIcon />
                            Enquire about this treatment
                          </a>
                          {next ? (
                            <button
                              type="button"
                              onClick={() => goTreatment(next.id)}
                              className="inline-flex items-center gap-2 min-h-[44px] text-base underline underline-offset-[6px] decoration-1 cursor-pointer"
                            >
                              Next: {next.name}
                              <Arrow />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        )
      })}
    </main>
  )
}
