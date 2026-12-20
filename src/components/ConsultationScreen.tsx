import { useEffect, useRef, useState } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from '../lib/gsap'
import { ClinicPhoto } from './ClinicPhoto'
import { Screen } from './Screen'

interface StepItem {
  num: string
  title: string
  description: string
  photoName: string
  photoAlt: string
  objectPosition?: string
}

const STEPS: StepItem[] = [
  {
    num: '1',
    title: 'Listen',
    description:
      'You share your skin or hair history, triggers, and ongoing treatments without rush.',
    photoName: 'consultation-4',
    photoAlt: 'Consultation planner and pen on a clean clinic desk',
    objectPosition: '50% 45%',
  },
  {
    num: '2',
    title: 'Examine',
    description:
      'A visual examination of the affected skin, scalp, or hair.',
    photoName: 'consultation-2',
    photoAlt: 'Consultation notepad, pen, and clinical magnifier on desk',
  },
  {
    num: '3',
    title: 'Explain',
    description:
      'Clear findings on what is causing the condition and which options apply.',
    photoName: 'consultation-3',
    photoAlt: 'Doctor discussing clinical findings with a patient across the consultation desk',
    objectPosition: '50% 30%',
  },
  {
    num: '4',
    title: 'Plan',
    description:
      'A structured prescription and follow-up schedule tailored to your routine.',
    photoName: 'consultation-4',
    photoAlt: 'Botanical stem shadow across textured porcelain linen',
  },
]

const STEP_MS = 2500

export function ConsultationScreen() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLDivElement>(null)
  const odometerTrackRef = useRef<HTMLDivElement>(null)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])
  const textRefs = useRef<(HTMLParagraphElement | null)[]>([])

  const [desktopActive, setDesktopActive] = useState(0)
  const [mobileIndex, setMobileIndex] = useState(0)
  const [inView, setInView] = useState(false)

  // Mobile: move through the steps automatically while the section is on screen
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio > 0.5),
      { threshold: [0, 0.5, 1] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return
    const id = window.setTimeout(
      () => setMobileIndex((i) => (i + 1) % STEPS.length),
      STEP_MS,
    )
    return () => window.clearTimeout(id)
  }, [inView, mobileIndex])

  useGSAP(
    () => {
      const wrapper = wrapperRef.current
      if (!wrapper) return

      const mm = gsap.matchMedia()

      mm.add('(min-width: 768px) and (min-height: 560px)', () => {
        const marker = markerRef.current
        const odo = odometerTrackRef.current
        const steps = stepRefs.current.filter(Boolean) as HTMLDivElement[]
        const texts = textRefs.current.filter(Boolean) as HTMLParagraphElement[]
        if (!marker || !odo || steps.length === 0) return

        if (prefersReducedMotion()) {
          gsap.set(texts, { clipPath: 'inset(0 0% 0 0)' })
          gsap.set(steps, { opacity: 1 })
          return
        }

        gsap.set(marker, { xPercent: 0 })
        gsap.set(odo, { yPercent: 0 })
        steps.forEach((el, idx) => {
          gsap.set(el, { opacity: idx === 0 ? 1 : 0.35 })
        })
        texts.forEach((el, idx) => {
          gsap.set(el, {
            clipPath: idx === 0 ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
          })
        })

        let lastActive = 0

        const applyStepState = (active: number) => {
          setDesktopActive(active)
          gsap.to(odo, {
            yPercent: -active * 25,
            duration: 0.45,
            ease: MOTION_EASE.enter,
            overwrite: 'auto',
          })
          steps.forEach((el, idx) => {
            gsap.to(el, {
              opacity: idx === active ? 1 : 0.35,
              duration: 0.35,
              ease: MOTION_EASE.transition,
              overwrite: 'auto',
            })
          })
          texts.forEach((el, idx) => {
            gsap.to(el, {
              clipPath:
                idx <= active ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
              duration: 0.45,
              ease: MOTION_EASE.enter,
              overwrite: 'auto',
            })
          })
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: '+=240%',
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const active = Math.min(3, Math.floor(self.progress * 3.999))
              if (active !== lastActive) {
                lastActive = active
                applyStepState(active)
              }
            },
          },
        })

        tl.to(
          marker,
          {
            left: '100%',
            xPercent: -100,
            duration: 3,
            ease: 'none',
          },
          0,
        )

        return () => {
          tl.scrollTrigger?.kill()
          tl.kill()
        }
      })

      return () => {
        mm.revert()
        ScrollTrigger.refresh()
      }
    },
    { scope: wrapperRef },
  )

  return (
    <div ref={wrapperRef} className="relative">
      <Screen
        id="consultation"
        theme="light"
        hairlineTop
        ariaLabel="A consultation, step by step"
      >
        {/* Top meta bar */}
        <div className="flex items-center justify-between hairline-b pb-2.5">
          <span className="text-base uppercase tracking-[0.14em] text-[var(--color-clay)]">
            A consultation, step by step
          </span>
          <span className="text-base opacity-80">02</span>
        </div>

        {/* Desktop layout: left steps + right crossfading photo */}
        <div className="hidden md:grid grid-cols-12 gap-8 items-center my-auto min-h-0">
          <div className="col-span-7 flex flex-col justify-center gap-6">
            <div className="grid grid-cols-12 items-end gap-4">
              <div className="col-span-8">
                <h2
                  className="font-display leading-[1.04]"
                  style={{ fontSize: 'var(--text-display-lg)' }}
                >
                  Four quiet stages,
                  <br />
                  never rushed.
                </h2>
              </div>

              {/* Rolling outline odometer numeral 1-4 */}
              <div className="col-span-4 flex justify-end">
                <div
                  aria-hidden="true"
                  className="h-[1.1em] overflow-hidden select-none"
                  style={{
                    fontSize: 'clamp(3.5rem, 8.5vh, 6.5rem)',
                    lineHeight: '1.1em',
                  }}
                >
                  <div
                    ref={odometerTrackRef}
                    className="flex flex-col will-change-transform"
                  >
                    {STEPS.map((s) => (
                      <span
                        key={s.num}
                        className="font-display block h-[1.1em] leading-[1.1em] text-right"
                        style={{
                          color: 'transparent',
                          WebkitTextStroke: '1.5px var(--color-ink)',
                        }}
                      >
                        0{s.num}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Horizontal hairline with clay marker */}
            <div className="relative w-full h-px bg-[var(--hairline-dark)]">
              <div
                ref={markerRef}
                className="absolute top-1/2 left-0 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[var(--color-clay)] will-change-transform"
              />
            </div>

            {/* 2x2 step grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              {STEPS.map((step, idx) => (
                <div
                  key={step.title}
                  ref={(el) => {
                    stepRefs.current[idx] = el
                  }}
                  className="flex flex-col gap-1.5"
                >
                  <div className="flex items-baseline justify-between hairline-b pb-1.5">
                    <h3 className="font-display text-[clamp(1.2rem,1.6vw,1.65rem)] leading-tight">
                      {step.title}
                    </h3>
                    <span className="text-base text-[var(--color-clay)]">
                      0{step.num}
                    </span>
                  </div>
                  <p
                    ref={(el) => {
                      textRefs.current[idx] = el
                    }}
                    className="text-base leading-snug"
                  >
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: Crossfading still-life photo per step */}
          <div className="col-span-5 relative h-[62svh] overflow-hidden">
            {STEPS.map((step, idx) => (
              <div
                key={step.photoName}
                aria-hidden={desktopActive !== idx}
                className="absolute inset-0 transition-opacity duration-500 ease-out"
                style={{ opacity: desktopActive === idx ? 1 : 0 }}
              >
                <ClinicPhoto
                  name={step.photoName}
                  alt={step.photoAlt}
                  sizes="42vw"
                  objectPosition={(step as { objectPosition?: string }).objectPosition ?? '50% 40%'}
                  disableReveal={idx > 0}
                  className="w-full h-full"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile layout: one photo + all four steps visible, nothing to tap or swipe */}
        <div className="md:hidden flex flex-col gap-3 my-auto min-h-0">
          <div className="relative h-[22svh] w-full overflow-hidden">
            {STEPS.map((step, idx) => (
              <div
                key={step.photoName + idx}
                aria-hidden={mobileIndex !== idx}
                className="absolute inset-0 transition-opacity duration-500 ease-out"
                style={{ opacity: mobileIndex === idx ? 1 : 0 }}
              >
                <ClinicPhoto
                  name={step.photoName}
                  alt={step.photoAlt}
                  sizes="100vw"
                  objectPosition={step.objectPosition ?? '50% 40%'}
                  disableReveal={idx > 0}
                  className="w-full h-full"
                />
              </div>
            ))}
          </div>

          <ol className="flex flex-col">
            {STEPS.map((step, idx) => {
              const active = mobileIndex === idx
              return (
                <li
                  key={step.title}
                  className="relative grid grid-cols-[2.5rem_1fr] gap-x-2 py-2.5 border-b border-[var(--hairline-dark)] first:border-t transition-opacity duration-300"
                  style={{ opacity: active ? 1 : 0.7 }}
                  aria-current={active ? 'step' : undefined}
                >
                  <span className="text-base tabular-nums text-[var(--color-clay)] pt-1">
                    0{step.num}
                  </span>
                  <div>
                    <h3 className="font-display text-[1.45rem] leading-none">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[0.95rem] leading-snug text-[var(--color-ink)]/85">
                      {step.description}
                    </p>
                  </div>
                  {active ? (
                    <span
                      key={mobileIndex}
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-[-1px] h-0.5 bg-[var(--color-clay)] origin-left"
                      style={{
                        animation: prefersReducedMotion()
                          ? 'none'
                          : `step-progress ${STEP_MS}ms linear forwards`,
                      }}
                    />
                  ) : null}
                </li>
              )
            })}
          </ol>
        </div>

        {/* Bottom hairline */}
        <div className="hairline-t pt-2.5 flex items-center justify-between text-base opacity-80">
          <span>In-clinic consultation</span>
          <span>Akola</span>
        </div>
      </Screen>
    </div>
  )
}