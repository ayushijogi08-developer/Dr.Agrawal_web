import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '../lib/gsap'
import { ClinicLogo } from './ClinicLogo'
import { CLINIC_WHATSAPP_URL } from './MobileBar'
import type { ScreenTheme } from './Screen'

const NAV_LINKS = [
  { label: 'Laser', to: '/laser' },
  { label: 'Skin', to: '/skin' },
  { label: 'Hair', to: '/hair' },
  { label: 'Cosmetic', to: '/cosmetic' },
  { label: 'Visit', to: '/visit' },
] as const

export function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState<ScreenTheme>('light')
  const lastScrollY = useRef(0)
  const isHidden = useRef(false)
  const location = useLocation()

  // Close mobile sheet on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Detect scroll direction (hide down / show up) + active screen polarity
  useEffect(() => {
    const detectPolarity = () => {
      const screens = document.querySelectorAll<HTMLElement>('[data-screen]')
      const probeY = 40
      for (const el of screens) {
        const rect = el.getBoundingClientRect()
        if (rect.top <= probeY && rect.bottom > probeY) {
          const next = (el.dataset.screenTheme as ScreenTheme) || 'light'
          setTheme((prev) => (prev === next ? prev : next))
          break
        }
      }
    }

    const onScroll = () => {
      detectPolarity()

      if (menuOpen) return
      const currentY = window.scrollY
      const delta = currentY - lastScrollY.current
      lastScrollY.current = currentY

      if (currentY < 24) {
        if (isHidden.current) {
          isHidden.current = false
          gsap.to(headerRef.current, {
            yPercent: 0,
            duration: prefersReducedMotion() ? 0 : 0.45,
            ease: MOTION_EASE.enter,
          })
        }
        return
      }

      if (delta > 6 && !isHidden.current) {
        isHidden.current = true
        gsap.to(headerRef.current, {
          yPercent: -100,
          duration: prefersReducedMotion() ? 0 : 0.4,
          ease: MOTION_EASE.transition,
        })
      } else if (delta < -6 && isHidden.current) {
        isHidden.current = false
        gsap.to(headerRef.current, {
          yPercent: 0,
          duration: prefersReducedMotion() ? 0 : 0.45,
          ease: MOTION_EASE.enter,
        })
      }
    }

    detectPolarity()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', detectPolarity, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', detectPolarity)
    }
  }, [menuOpen, location.pathname])

  // Mobile full-screen plum sheet circular clip-path reveal + staggered links
  useGSAP(
    () => {
      const sheet = sheetRef.current
      const btn = menuBtnRef.current
      if (!sheet || !btn) return

      const rect = btn.getBoundingClientRect()
      const cx = Math.round(rect.left + rect.width / 2)
      const cy = Math.round(rect.top + rect.height / 2)
      const origin = `${cx}px ${cy}px`

      const links = linkRefs.current.filter(Boolean)
      const reduced = prefersReducedMotion()

      if (menuOpen) {
        gsap.set(sheet, { pointerEvents: 'auto', visibility: 'visible' })
        if (reduced) {
          gsap.set(sheet, { clipPath: `circle(150% at ${origin})` })
          gsap.set(links, { y: 0, opacity: 1 })
          return
        }

        gsap.fromTo(
          sheet,
          { clipPath: `circle(0% at ${origin})` },
          {
            clipPath: `circle(150% at ${origin})`,
            duration: 0.65,
            ease: MOTION_EASE.transition,
          },
        )
        gsap.fromTo(
          links,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
            delay: 0.18,
            ease: MOTION_EASE.enter,
          },
        )
      } else {
        if (reduced) {
          gsap.set(sheet, {
            clipPath: `circle(0% at ${origin})`,
            pointerEvents: 'none',
            visibility: 'hidden',
          })
          return
        }
        gsap.to(sheet, {
          clipPath: `circle(0% at ${origin})`,
          duration: 0.45,
          ease: MOTION_EASE.transition,
          onComplete: () => {
            gsap.set(sheet, { pointerEvents: 'none', visibility: 'hidden' })
          },
        })
      }
    },
    { dependencies: [menuOpen] },
  )

  const isDarkSurface = theme === 'dark'
  const textClass = isDarkSurface
    ? 'text-[var(--color-porcelain)]'
    : 'text-[var(--color-ink)]'
  const hairlineClass = isDarkSurface
    ? 'border-[var(--hairline-light)]'
    : 'border-[var(--hairline-dark)]'
  const bgClass = isDarkSurface
    ? 'bg-[var(--color-ink)]/92'
    : 'bg-[var(--color-porcelain)]/92'

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 z-40 border-b will-change-transform ${bgClass} ${textClass} ${hairlineClass}`}
        style={{
          paddingLeft: 'var(--space-gutter-x)',
          paddingRight: 'var(--space-gutter-x)',
        }}
      >
        <div className="h-[72px] flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3 leading-none group">
            <ClinicLogo className="w-11 h-11" onDark={isDarkSurface} />
            <span className="flex flex-col">
              <span className="font-display text-[1.15rem] tracking-tight">
                Dr. Agrawal&apos;s
              </span>
              <span className="text-[0.75rem] tracking-[0.14em] uppercase opacity-80 mt-1">
                Skin · Hair · Laser
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-base font-normal tracking-wide opacity-80 hover:opacity-100"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={CLINIC_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden md:inline-flex items-center px-4 py-1.5 text-base font-medium border ${hairlineClass} hover:border-[var(--color-clay)]`}
            >
              WhatsApp
            </a>

            <button
              ref={menuBtnRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-sheet"
              onClick={() => setMenuOpen((v) => !v)}
              className={`md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3.5 py-1.5 text-base font-medium border ${hairlineClass}`}
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen plum sheet for mobile */}
      <div
        id="mobile-nav-sheet"
        ref={sheetRef}
        aria-hidden={!menuOpen}
        style={{
          visibility: 'hidden',
          pointerEvents: 'none',
          clipPath: 'circle(0% at 90% 34px)',
        }}
        className="md:hidden fixed inset-0 z-30 bg-[var(--color-ink)] text-[var(--color-porcelain)] flex flex-col justify-between px-[var(--space-gutter-x)] pt-24 pb-[calc(var(--mobile-bar-h)+2rem)]"
      >
        <div className="flex items-center justify-between hairline-light-b pb-4">
          <span className="text-base tracking-[0.14em] uppercase text-[var(--color-apricot)]">
            Navigation
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="text-base text-[var(--color-porcelain)] border border-[var(--hairline-light)] px-3 py-1"
          >
            Close
          </button>
        </div>

        <nav aria-label="Mobile" className="flex flex-col gap-3 my-auto">
          {NAV_LINKS.map((item, idx) => (
            <Link
              key={item.to}
              ref={(el) => {
                linkRefs.current[idx] = el
              }}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className="font-display text-[clamp(2rem,8vw,3.25rem)] leading-[1.12] py-1 text-[var(--color-porcelain)] hover:text-[var(--color-apricot)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hairline-light-t pt-4 flex items-center justify-between text-base opacity-80">
          <span>Akola, Maharashtra</span>
          <a
            href={CLINIC_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-apricot)] underline underline-offset-4"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </>
  )
}
