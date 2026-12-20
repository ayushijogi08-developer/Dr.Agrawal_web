import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap'
import { CLINIC_WHATSAPP_URL } from './MobileBar'
import { Screen } from './Screen'

/* "The lens": a skin doctor's magnifying glass. Pick a word, see it under the glass.
   Check these file names against public/photos. */
const VIEWS = [
  { word: 'Skin', note: 'Acne, scars and pigmentation', img: '/photos/skin-1440.webp?v=2' },
  { word: 'Hair', note: 'Hair fall and thinning', img: '/photos/hair-1440.webp?v=2' },
  { word: 'Laser', note: 'Hair and tattoo removal', img: '/photos/laser-1440.webp?v=2' },
  { word: 'Brows', note: 'Eyebrow microblading', img: '/photos/cosmetic-1440.webp?v=2' },
]

export function Hero() {
  const rootRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<SVGSVGElement>(null)
  const [active, setActive] = useState(0)
  const [prev, setPrev] = useState(0)
  const [paused, setPaused] = useState(false)
  const resumeRef = useRef<number | undefined>(undefined)

  const holdThenResume = useCallback(() => {
    setPaused(true)
    window.clearTimeout(resumeRef.current)
    resumeRef.current = window.setTimeout(() => setPaused(false), 2500)
  }, [])

  useEffect(() => () => window.clearTimeout(resumeRef.current), [])

  const selectView = useCallback((next: number) => {
    setActive((curr) => {
      if (curr === next) return curr
      setPrev(curr)
      return next
    })
  }, [])

  // Preload all four lens images
  useEffect(() => {
    VIEWS.forEach((v) => {
      const preload = new Image()
      preload.src = v.img
    })
  }, [])

  useEffect(() => {
    if (paused || prefersReducedMotion()) return
    const id = window.setInterval(() => {
      setActive((curr) => {
        const next = (curr + 1) % VIEWS.length
        setPrev(curr)
        return next
      })
    }, 2500)
    return () => window.clearInterval(id)
  }, [paused])

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('[data-word]', { xPercent: -8, opacity: 0, duration: 1, stagger: 0.09, ease: 'expo.out' })
      gsap.from('[data-lens]', { scale: 0.7, rotate: -20, opacity: 0, duration: 1.4, ease: 'expo.out' })
      gsap.to(ringRef.current, { rotate: 360, duration: 40, repeat: -1, ease: 'none', transformOrigin: '50% 50%' })
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef} className="relative">
      <Screen
        id="hero"
        theme="dark"
        ariaLabel="Dr. Agrawal's Advance Skin, Hair And Laser Clinic"
        surfaceClassName="bg-[#1b0d12] text-[#f3ece4]"
      >
        <div className="grid h-full min-h-0 grid-cols-1 content-center items-center gap-3 pt-14 md:grid-cols-2 md:gap-10 md:pt-10">
          {/* Lens */}
          <div
            data-lens
            className="relative mx-auto aspect-square w-[min(64vw,30svh)] md:order-2 md:w-[min(38vw,64svh)]"
          >
            <svg ref={ringRef} viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 h-full w-full">
              <defs>
                <path id="lens-ring" d="M100 100 m-93 0 a93 93 0 1 1 186 0 a93 93 0 1 1 -186 0" />
              </defs>
              <text fill="#f2b48c" fontSize="7.5" letterSpacing="2.4">
                <textPath href="#lens-ring" textLength="578">
                  Dr. Agrawal’s Skin, Hair and Laser Clinic ✦ Akola ✦ Since 2010 ✦
                </textPath>
              </text>
            </svg>

            <div className="absolute inset-[8%] overflow-hidden rounded-full border border-[#f2b48c]/60">
              {VIEWS.map((v, i) => {
                const isActive = i === active
                const isPrev = i === prev && prev !== active
                return (
                  <img
                    key={v.word}
                    src={v.img}
                    alt={isActive ? v.note : ''}
                    aria-hidden={!isActive}
                    className="absolute inset-0 h-full w-full object-cover motion-reduce:transition-none"
                    style={{
                      clipPath: isActive || isPrev ? 'circle(75% at 50% 50%)' : 'circle(0% at 50% 50%)',
                      transform: isActive || isPrev ? 'scale(1)' : 'scale(1.35)',
                      transition: isActive
                        ? 'clip-path 900ms cubic-bezier(.77,0,.18,1), transform 1400ms cubic-bezier(.16,1,.3,1)'
                        : 'none',
                      zIndex: isActive ? 2 : isPrev ? 1 : 0,
                    }}
                  />
                )
              })}
              <div className="pointer-events-none absolute inset-0 z-10 rounded-full shadow-[inset_0_0_60px_rgba(27,13,18,0.65)]" />
            </div>
          </div>

          {/* Words and actions */}
          <div className="flex min-h-0 flex-col gap-3 md:order-1 md:gap-4">
            <div className="flex flex-col gap-1">
              <h1
                className="font-display leading-[1.08] text-[#f3ece4]"
                style={{ fontSize: 'clamp(1.75rem, min(3.2vw, 5.5vh), 3.25rem)' }}
              >
                Skin and hair care, looked at closely.
              </h1>
              <p className="text-base opacity-85">
                With Dr. Poonam Agrawal in Akola
              </p>
            </div>

            <ul
              className="grid grid-cols-2 gap-x-4 md:block"
              onMouseLeave={() => setPaused(false)}
            >
              {VIEWS.map((v, i) => (
                <li key={v.word} data-word>
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onMouseEnter={() => { holdThenResume(); selectView(i) }}
                    onFocus={() => { holdThenResume(); selectView(i) }}
                    onBlur={() => setPaused(false)}
                    onClick={() => { holdThenResume(); selectView(i) }}
                    className="flex w-full min-h-[44px] cursor-pointer flex-col items-start text-left md:flex-row md:items-center md:gap-6"
                  >
                    <span
                      className="font-display leading-[1.04] transition-colors duration-500"
                      style={{
                        fontSize: 'clamp(1.85rem, min(5.5vw, 7.2vh), 5.25rem)',
                        color: i === active ? '#f3ece4' : 'transparent',
                        WebkitTextStroke: '1.2px rgba(243,236,228,0.85)',
                      }}
                    >
                      {v.word}
                    </span>
                    <span
                      className="hidden md:block text-base text-[#f2b48c] transition-opacity duration-500 md:max-w-[14rem]"
                      style={{ opacity: i === active ? 1 : 0 }}
                    >
                      {v.note}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <p
              aria-live="polite"
              className="md:hidden min-h-[1.5rem] text-base text-[#f2b48c]"
            >
              {VIEWS[active].note}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={CLINIC_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#f2b48c] px-7 font-medium text-[#1b0d12] hover:bg-[#f3ece4] md:w-auto"
              >
                Book on WhatsApp
              </a>
              <Link
                to="/laser"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#f3ece4]/40 px-6 text-[#f3ece4] transition-colors duration-200 hover:border-[#f2b48c] hover:text-[#f2b48c] md:w-auto"
              >
                See all treatments
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </Screen>
    </div>
  )
}
