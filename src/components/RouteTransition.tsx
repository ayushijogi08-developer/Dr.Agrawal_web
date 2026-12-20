import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  ScrollTrigger,
} from '../lib/gsap'
import { useSmoothScroll } from './SmoothScrollProvider'

function getPanelColorForPath(pathname: string): string {
  const clean = pathname.split('#')[0].replace(/^\//, '') as keyof typeof CATEGORIES
  if (clean in CATEGORIES) {
    return CATEGORIES[clean].panelColor
  }
  return '#231419'
}

export function RouteTransition() {
  const panelRef = useRef<HTMLDivElement>(null)
  const isAnimating = useRef(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { lenis } = useSmoothScroll()

  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return
      }

      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (!anchor) return

      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return

      const rawHref = anchor.getAttribute('href')
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('http') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return
      }

      if (rawHref === location.pathname) {
        e.preventDefault()
        if (lenis) {
          lenis.scrollTo(0)
        } else {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        }
        return
      }

      if (prefersReducedMotion()) {
        // Let React Router handle immediately, just reset scroll
        window.scrollTo(0, 0)
        return
      }

      e.preventDefault()
      if (isAnimating.current) return

      const panel = panelRef.current
      if (!panel) {
        navigate(rawHref)
        return
      }

      isAnimating.current = true
      panel.style.backgroundColor = getPanelColorForPath(rawHref)

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(panel, { visibility: 'hidden', scaleX: 0 })
          isAnimating.current = false
          ScrollTrigger.refresh()
        },
      })

      // 0.35s expand from left beam + 0.35s collapse back into left beam = 0.7s
      tl.set(panel, {
        visibility: 'visible',
        scaleX: 0.004,
        transformOrigin: 'left center',
      })
        .to(panel, {
          scaleX: 1,
          duration: 0.35,
          ease: MOTION_EASE.transition,
        })
        .add(() => {
          navigate(rawHref)
          if (!rawHref.includes('#')) {
            if (lenis) {
              lenis.scrollTo(0, { immediate: true })
            }
            window.scrollTo(0, 0)
          }
        })
        .to(panel, {
          scaleX: 0,
          duration: 0.35,
          ease: MOTION_EASE.transition,
        })
    }

    document.addEventListener('click', onDocumentClick, true)
    return () => document.removeEventListener('click', onDocumentClick, true)
  }, [location.pathname, navigate, lenis])

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      style={{ visibility: 'hidden', transform: 'scaleX(0)' }}
      className="fixed inset-0 z-[45] pointer-events-none will-change-transform"
    />
  )
}
