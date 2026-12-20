import { useRef, useState } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '../lib/gsap'
import { ClinicLogo } from './ClinicLogo'

const STORAGE_KEY = 'agrawal_clinic_loader_seen'

export function Loader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false
    if (prefersReducedMotion()) return false
    return !window.sessionStorage.getItem(STORAGE_KEY)
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const topHalfRef = useRef<HTMLDivElement>(null)
  const bottomHalfRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const logoWrapRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!visible) return

      const tl = gsap.timeline({
        onComplete: () => {
          window.sessionStorage.setItem(STORAGE_KEY, '1')
          setVisible(false)
        },
      })

      tl.fromTo(
        logoWrapRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.48, ease: MOTION_EASE.enter },
      )
        .fromTo(
          lineRef.current,
          { scaleX: 0, opacity: 1 },
          { scaleX: 1, duration: 0.36, ease: MOTION_EASE.enter },
          '-=0.12',
        )
        .to([logoWrapRef.current, lineRef.current], {
          opacity: 0,
          duration: 0.14,
          ease: MOTION_EASE.transition,
        })
        .to(
          topHalfRef.current,
          {
            yPercent: -100,
            duration: 0.58,
            ease: MOTION_EASE.transition,
          },
          '<0.04',
        )
        .to(
          bottomHalfRef.current,
          {
            yPercent: 100,
            duration: 0.58,
            ease: MOTION_EASE.transition,
          },
          '<',
        )
    },
    { scope: rootRef, dependencies: [visible] },
  )

  if (!visible) return null

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
    >
      <div
        ref={topHalfRef}
        className="absolute top-0 inset-x-0 h-1/2 bg-[var(--color-ink)] will-change-transform"
      />
      <div
        ref={bottomHalfRef}
        className="absolute bottom-0 inset-x-0 h-1/2 bg-[var(--color-ink)] will-change-transform"
      />
      <div
        ref={lineRef}
        className="absolute top-1/2 inset-x-0 h-px -translate-y-1/2 bg-[var(--color-apricot)] origin-left will-change-transform"
      />
      <div
        ref={logoWrapRef}
        className="absolute inset-0 flex items-center justify-center"
      >
        <ClinicLogo className="w-28 h-28" onDark />
      </div>
    </div>
  )
}
