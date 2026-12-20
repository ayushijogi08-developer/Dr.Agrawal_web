import { useRef } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '../lib/gsap'
import { ClinicPhoto } from './ClinicPhoto'
import { Screen } from './Screen'

const DISCIPLINES = [
  'Cosmetologist',
  'Trichologist',
  'Skin Aesthetician',
] as const

export function DermatologistScreen() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const outlineNameRef = useRef<HTMLSpanElement>(null)
  const solidNameRef = useRef<HTMLSpanElement>(null)
  const ruleRefs = useRef<(HTMLDivElement | null)[]>([])

  useGSAP(
    () => {
      const wrapper = wrapperRef.current
      const outlineName = outlineNameRef.current
      const solidName = solidNameRef.current
      const rules = ruleRefs.current.filter(Boolean) as HTMLDivElement[]
      if (!wrapper || !outlineName || !solidName) return

      if (prefersReducedMotion()) {
        gsap.set(solidName, { clipPath: 'inset(0 0% 0 0)' })
        gsap.set(outlineName, { opacity: 0 })
        gsap.set(rules, { scaleX: 1 })
        return
      }

      gsap.fromTo(
        solidName,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 65%',
            end: 'top 15%',
            scrub: 0.4,
            onUpdate: (self) => {
              gsap.set(outlineName, {
                opacity: self.progress >= 0.96 ? 0 : 1,
              })
            },
          },
        },
      )

      gsap.fromTo(
        rules,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: MOTION_EASE.enter,
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 45%',
            once: true,
          },
        },
      )
    },
    { scope: wrapperRef },
  )

  return (
    <div ref={wrapperRef} className="relative">
      <Screen
        id="dermatologist"
        theme="light"
        hairlineTop
        ariaLabel="Your doctor"
      >
        {/* Top meta bar */}
        <div className="flex items-center justify-between hairline-b pb-2.5">
          <span className="text-base uppercase tracking-[0.14em] text-[var(--color-sage)]">
            Your doctor
          </span>
          <span className="text-base opacity-80">03</span>
        </div>

        {/* Main composition: Mobile top 36% photo, Desktop right 5-col photo */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-10 items-center my-auto min-h-0">
          {/* Photo (top on mobile, right column on desktop) */}
          <div className="md:order-2 md:col-span-5 h-[28svh] md:h-[56svh]">
            <ClinicPhoto
              name="doctor"
              alt="Medical consultation room with examination bed, desk, and chairs"
              sizes="(max-width: 767px) 100vw, 42vw"
              objectPosition="50% 58%"
              className="w-full h-full"
            />
          </div>

          {/* Left: Outline-to-solid name + ruled specialties */}
          <div className="md:order-1 md:col-span-7 flex flex-col gap-3">
            <h2
              className="relative font-display leading-[1.16] pb-[0.18em] overflow-visible select-none"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw + 1.4vh, 4.75rem)' }}
            >
              <span
                ref={outlineNameRef}
                className="block"
                style={{
                  color: 'transparent',
                  WebkitTextStroke: '1.25px var(--color-ink)',
                }}
              >
                Dr. Poonam
                <br />
                Agrawal
              </span>

              <span
                ref={solidNameRef}
                aria-hidden="true"
                className="absolute inset-0 block text-[var(--color-ink)]"
              >
                Dr. Poonam
                <br />
                Agrawal
              </span>
            </h2>

            <p className="text-base opacity-85">
              Practising in Akola since 2010.
            </p>

            <div>
              <ul aria-label="Specialties" className="flex flex-col">
                {DISCIPLINES.map((role, idx) => (
                  <li key={role} className="relative py-2">
                    <div
                      ref={(el) => {
                        ruleRefs.current[idx] = el
                      }}
                      className="absolute top-0 inset-x-0 h-px bg-[var(--hairline-dark)] origin-left will-change-transform"
                    />
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[clamp(1.15rem,1.4vw+0.4vh,1.55rem)] leading-tight">
                        {role}
                      </span>
                      <span className="text-base text-[var(--color-sage)]">
                        0{idx + 1}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div
                ref={(el) => {
                  ruleRefs.current[DISCIPLINES.length] = el
                }}
                className="h-px bg-[var(--hairline-dark)] origin-left will-change-transform"
              />
            </div>
          </div>
        </div>

        {/* Bottom hairline */}
        <div className="hairline-t pt-2.5 flex items-center justify-between text-base opacity-80">
          <span>Medical consultation · Akola</span>
          <span>Dr. Agrawal&apos;s Clinic</span>
        </div>
      </Screen>
    </div>
  )
}
