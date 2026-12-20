import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, type CategoryData } from '../data/categories'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  SplitText,
  useGSAP,
} from '../lib/gsap'
import { ClinicPhoto } from './ClinicPhoto'
import { Screen, type ScreenTheme } from './Screen'
import { useTreatmentQuickView } from './TreatmentQuickView'

export interface TreatmentItem {
  id: string
  name: string
  description: string
}

interface CategoryScreenShellProps {
  id: CategoryData['slug']
  chapter: string
  title: string
  route: string
  theme: ScreenTheme
  surfaceClassName?: string
  photoName?: string
  treatments: TreatmentItem[]
  splitEight?: boolean
}

export function CategoryScreenShell({
  id,
  chapter,
  title,
  route,
  theme,
  surfaceClassName,
  photoName,
  treatments,
  splitEight = false,
}: CategoryScreenShellProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listWrapRef = useRef<HTMLDivElement>(null)
  const mobileTrackRef = useRef<HTMLDivElement>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [mobilePage, setMobilePage] = useState(0)
  const { openQuickView } = useTreatmentQuickView()

  const isDark = theme === 'dark'
  const hairlineClass = isDark ? 'hairline-light-b' : 'hairline-b'
  const hairlineTopClass = isDark ? 'hairline-light-t' : 'hairline-t'
  const borderClass = isDark
    ? 'border-[var(--hairline-light)]'
    : 'border-[var(--hairline-dark)]'

  const categoryData = CATEGORIES[id]

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const wrapper = wrapperRef.current
      const heading = headingRef.current
      const listWrap = listWrapRef.current
      if (!wrapper || !heading || !listWrap) return

      const split = SplitText.create(heading, {
        type: 'lines',
        mask: 'lines',
      })
      gsap.set(split.masks, {
        paddingBottom: '0.15em',
        marginBottom: '-0.15em',
      })

      const rows = listWrap.querySelectorAll('li')

      const headingTween = gsap.from(split.lines, {
        yPercent: 110,
        duration: 0.85,
        stagger: 0.1,
        ease: MOTION_EASE.enter,
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 78%',
          once: true,
        },
      })

      const rowsTween = gsap.fromTo(
        rows,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.05,
          ease: MOTION_EASE.enter,
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 75%',
            once: true,
          },
        },
      )

      return () => {
        headingTween.scrollTrigger?.kill()
        headingTween.kill()
        rowsTween.scrollTrigger?.kill()
        rowsTween.kill()
        split.revert()
      }
    },
    { scope: wrapperRef },
  )

  const activeTreatment = treatments[activeIndex] ?? treatments[0]

  const hoverBgClass = isDark
    ? 'hover:bg-[var(--color-porcelain)]/[0.08] focus-visible:bg-[var(--color-porcelain)]/[0.08]'
    : 'hover:bg-[var(--color-ink)]/[0.05] focus-visible:bg-[var(--color-ink)]/[0.05]'

  const hoverTextClass = isDark
    ? 'group-hover:text-[var(--color-apricot)] group-focus-visible:text-[var(--color-apricot)]'
    : 'group-hover:text-[var(--color-clay)] group-focus-visible:text-[var(--color-clay)]'

  const renderTreatmentButton = (item: TreatmentItem, idx: number) => {
    const detailed = categoryData.treatments.find((t) => t.id === item.id)
    return (
      <li key={item.id} className={`border-b ${borderClass}`}>
        <button
          type="button"
          onMouseEnter={() => setActiveIndex(idx)}
          onFocus={() => setActiveIndex(idx)}
          onClick={(e) => {
            setActiveIndex(idx)
            if (detailed) openQuickView(id, detailed, e.currentTarget)
          }}
          className={`w-full min-h-[38px] md:min-h-[clamp(34px,5.2vh,44px)] py-1 md:py-0.5 px-1.5 flex items-center justify-between gap-3 text-left cursor-pointer group transition-none ${hoverBgClass}`}
        >
          <span className={`text-base leading-snug ${hoverTextClass}`}>
            {item.name}
          </span>
          <span
            aria-hidden="true"
            className={`w-6 h-6 rounded-full border ${borderClass} flex items-center justify-center shrink-0 text-sm leading-none transition-transform duration-200 group-hover:rotate-45 group-focus-visible:rotate-45 ${hoverTextClass}`}
          >
            +
          </span>
        </button>
      </li>
    )
  }

  const handleMobileScroll = () => {
    const el = mobileTrackRef.current
    if (!el || el.clientWidth === 0) return
    const idx = Math.round(el.scrollLeft / el.clientWidth)
    if (idx !== mobilePage) setMobilePage(idx)
  }

  const scrollToMobilePage = (page: number) => {
    const el = mobileTrackRef.current
    if (!el) return
    el.scrollTo({
      left: page * el.clientWidth,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
    setMobilePage(page)
  }

  const firstHalf = splitEight ? treatments.slice(0, 4) : treatments
  const secondHalf = splitEight ? treatments.slice(4, 8) : []

  return (
    <div ref={wrapperRef} className="relative">
      <Screen
        id={id}
        theme={theme}
        surfaceClassName={surfaceClassName}
        hairlineTop
        ariaLabel={`${chapter} ${title}`}
      >
        {/* Tall photo filling the right half on desktop (bright and uncovered) */}
        <div className="hidden md:block absolute inset-y-0 right-0 w-1/2 z-0">
          <ClinicPhoto
            name={photoName ?? id}
            alt={`${title} clinical care`}
            sizes="50vw"
            objectPosition={id === 'cosmetic' ? '50% 40%' : '50% 35%'}
            className="w-full h-full"
          />
        </div>

        {/* Top chapter header */}
        <div
          className={`relative z-10 flex items-center justify-between ${hairlineClass} pb-2.5 md:w-[46%]`}
        >
          <span className="text-base uppercase tracking-[0.14em] opacity-90">
            Chapter {chapter}
          </span>
          <Link
            to={route}
            className="min-h-[36px] md:min-h-[44px] inline-flex items-center text-base underline underline-offset-4 hover:opacity-75"
          >
            Read more
          </Link>
        </div>

        {/* Main editorial body */}
        <div className="relative z-10 flex flex-col gap-2 md:gap-[clamp(0.5rem,1.6vh,0.875rem)] flex-1 md:flex-none md:my-auto py-3 md:py-0 min-h-0 md:w-[46%]">
          {/* Mobile flexible photo */}
          <div className="md:hidden relative flex-1 min-h-[8svh] w-full overflow-hidden">
            <ClinicPhoto
              name={photoName ?? id}
              alt={`${title} clinical care`}
              sizes="100vw"
              objectPosition={id === 'cosmetic' ? '50% 40%' : '50% 35%'}
                className="w-full h-full"
            />
          </div>

          <h2
            ref={headingRef}
            className="font-display leading-[0.98]"
            style={{ fontSize: 'clamp(1.65rem, min(2.5vw + 1.3vh, 6.5vh), 3.4rem)' }}
          >
            {title}
          </h2>

          <div ref={listWrapRef}>
            {splitEight ? (
              <>
                <div className="hidden md:grid grid-cols-2 gap-x-5">
                  <ul className={`border-t ${borderClass}`}>
                    {firstHalf.map((item, i) =>
                      renderTreatmentButton(item, i),
                    )}
                  </ul>
                  <ul className={`border-t ${borderClass}`}>
                    {secondHalf.map((item, i) =>
                      renderTreatmentButton(item, i + 4),
                    )}
                  </ul>
                </div>

                <div className="md:hidden flex flex-col gap-1">
                  <div
                    ref={mobileTrackRef}
                    onScroll={handleMobileScroll}
                    className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
                    style={{ scrollbarWidth: 'none' }}
                  >
                    <ul
                      className={`w-full shrink-0 snap-center border-t ${borderClass}`}
                    >
                      {firstHalf.map((item, i) =>
                        renderTreatmentButton(item, i),
                      )}
                    </ul>
                    <ul
                      className={`w-full shrink-0 snap-center border-t ${borderClass}`}
                    >
                      {secondHalf.map((item, i) =>
                        renderTreatmentButton(item, i + 4),
                      )}
                    </ul>
                  </div>

                  <div className="flex items-center gap-1">
                    {[0, 1].map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-label={`Treatments page ${p + 1}`}
                        onClick={() => scrollToMobilePage(p)}
                        className="min-w-[44px] min-h-[24px] flex items-center justify-center"
                      >
                        <span
                          className={`block h-2 ${
                            mobilePage === p
                              ? 'w-6 bg-current'
                              : 'w-2 bg-current opacity-30'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <ul className={`border-t ${borderClass}`}>
                {treatments.map((item, idx) =>
                  renderTreatmentButton(item, idx),
                )}
              </ul>
            )}
          </div>

          <p
            aria-live="polite"
            className="text-[0.95rem] md:text-base leading-snug opacity-95 md:min-h-[2.75rem]"
          >
            {activeTreatment.description}
          </p>
        </div>

        {/* Bottom hairline */}
        <div
          className={`relative z-10 ${hairlineTopClass} pt-2.5 flex items-center justify-between text-base opacity-85 md:w-[46%]`}
        >
          <span>{title} · Akola</span>
          <span>{chapter}</span>
        </div>
      </Screen>
    </div>
  )
}
