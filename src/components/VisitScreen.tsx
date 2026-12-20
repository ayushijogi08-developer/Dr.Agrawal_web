import { useEffect, useRef, useState } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  SplitText,
  useGSAP,
} from '../lib/gsap'
import { ClinicLogo } from './ClinicLogo'
import { CLINIC_TEL_URL, CLINIC_WHATSAPP_URL } from './MobileBar'
import { Screen } from './Screen'

const MAPS_SEARCH_URL =
  "https://www.google.com/maps/search/?api=1&query=Dr.+Agrawal's+Advance+Skin+Hair+And+Laser+Clinic+1st+Floor+Murarka+Complex+ZP+Road+New+Radhakisan+Plots+Akola+444001"

const MAPS_EMBED_URL =
  'https://www.google.com/maps?q=1st+Floor,+Murarka+Complex,+ZP+Road,+Opposite+Hospital+Main+Road,+New+Radhakisan+Plots,+Akola+444001&output=embed'

function isClinicOpenIST(): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(new Date())

    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? ''
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '-1')

    if (weekday === 'Sun' || hour < 0) return false
    return hour >= 11 && hour < 20
  } catch {
    return false
  }
}

export function VisitScreen() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const footerNameRef = useRef<HTMLDivElement>(null)

  const [isOpen, setIsOpen] = useState<boolean>(() => isClinicOpenIST())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIsOpen(isClinicOpenIST())
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useGSAP(
    () => {
      const wrapper = wrapperRef.current
      const footerName = footerNameRef.current
      if (!wrapper || !footerName) return

      if (prefersReducedMotion()) return

      const split = SplitText.create(footerName, {
        type: 'chars',
        mask: 'chars',
      })
      gsap.set(split.masks, {
        paddingBottom: '0.15em',
        marginBottom: '-0.15em',
      })

      const charsTween = gsap.from(split.chars, {
        yPercent: 110,
        duration: 0.9,
        stagger: 0.025,
        ease: MOTION_EASE.enter,
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 45%',
          once: true,
        },
      })

      return () => {
        charsTween.scrollTrigger?.kill()
        charsTween.kill()
        split.revert()
      }
    },
    { scope: wrapperRef },
  )

  return (
    <div ref={wrapperRef} className="relative">
      <Screen
        id="visit"
        theme="dark"
        hairlineTop
        ariaLabel="Visit the clinic"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between hairline-light-b pb-2.5">
          <span className="text-base uppercase tracking-[0.14em] text-[var(--color-apricot)]">
            Visit
          </span>
          <span className="inline-flex items-center gap-2 text-base">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full ${
                isOpen ? 'bg-[var(--color-sage)]' : 'bg-[var(--color-clay)]'
              }`}
            />
            <span>{isOpen ? 'Open now' : 'Closed now'}</span>
          </span>
        </div>

        {/* Main details + real Google Maps embed (no photos in address/hours area) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-3 md:gap-x-8 items-center my-auto min-h-0">
          {/* Google Maps embed (top on mobile, right 6 cols on desktop) */}
          <div className="md:order-2 md:col-span-6 h-[26svh] md:h-[46svh] border border-[var(--hairline-light)] overflow-hidden bg-[var(--color-ink)]">
            <iframe
              title="Dr. Agrawal's Clinic location on Google Maps"
              src={MAPS_EMBED_URL}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
          </div>

          {/* Left: Address, hours, phone, actions */}
          <div className="md:order-1 md:col-span-6 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-base leading-snug text-[var(--color-porcelain)]">
                Dr. Agrawal&apos;s Advance Skin, Hair And Laser Clinic
              </p>
              <p className="text-base opacity-90">
                1st Floor, Murarka Complex, ZP Road, Opposite Hospital Main
                Road, New Radhakisan Plots, Akola 444001
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 hairline-light-t pt-2.5 text-base">
              <div>
                <span className="block uppercase tracking-[0.12em] opacity-75">
                  Hours
                </span>
                <span className="block mt-0.5">Mon–Sat 11 AM–8 PM</span>
                <span className="block opacity-85">Sunday by appointment</span>
              </div>
              <div>
                <span className="block uppercase tracking-[0.12em] opacity-75">
                  Phone
                </span>
                <a
                  href={CLINIC_TEL_URL}
                  className="inline-flex items-center min-h-[44px] underline underline-offset-4 hover:text-[var(--color-apricot)]"
                >
                  +91 72648 56882
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={CLINIC_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] px-4 py-2 text-base font-medium bg-[var(--color-apricot)] text-[var(--color-ink)] hover:bg-[var(--color-porcelain)]"
              >
                WhatsApp
              </a>
              <a
                href={CLINIC_TEL_URL}
                className="inline-flex items-center min-h-[44px] px-4 py-2 text-base border border-[var(--hairline-light)] hover:border-[var(--color-apricot)]"
              >
                Call
              </a>
              <a
                href={MAPS_SEARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] text-base underline underline-offset-4 decoration-[var(--color-apricot)] hover:text-[var(--color-apricot)] ml-1"
              >
                Get directions
              </a>
            </div>

            <p className="text-base opacity-80">
              Women-owned · LGBTQ+ friendly · Wheelchair accessible entrance
            </p>
          </div>
        </div>

        {/* Footer: Huge clinic name + logo across the bottom */}
        <footer className="hairline-light-t pt-3 pb-2 overflow-hidden flex items-center justify-between gap-4">
          <div
            ref={footerNameRef}
            className="font-display leading-[1.2] pb-[0.1em] tracking-tight text-[var(--color-porcelain)] whitespace-nowrap"
            style={{ fontSize: 'clamp(2.2rem, min(6.5vw, 10vh), 5.25rem)' }}
          >
            Dr. Agrawal&apos;s
          </div>
          <ClinicLogo className="w-14 h-14 md:w-20 md:h-20" onDark />
        </footer>
      </Screen>
    </div>
  )
}
