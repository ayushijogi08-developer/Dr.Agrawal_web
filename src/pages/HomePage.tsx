import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BeforeAfterScreen } from '../components/BeforeAfterScreen'
import { BeforeFirstVisitScreen } from '../components/BeforeFirstVisitScreen'
import { CosmeticScreen } from '../components/categories/CosmeticScreen'
import { HairScreen } from '../components/categories/HairScreen'
import { LaserScreen } from '../components/categories/LaserScreen'
import { SkinScreen } from '../components/categories/SkinScreen'
import { ConsultationScreen } from '../components/ConsultationScreen'
import { DermatologistScreen } from '../components/DermatologistScreen'
import { Hero } from '../components/Hero'
import { useSmoothScroll } from '../components/SmoothScrollProvider'
import { TreatmentQuickViewProvider } from '../components/TreatmentQuickView'
import { VisitScreen } from '../components/VisitScreen'
import { WhatWeTreatScreen } from '../components/WhatWeTreatScreen'

export function HomePage() {
  const location = useLocation()
  const { lenis } = useSmoothScroll()

  useEffect(() => {
    if (!location.hash) return
    const targetId = location.hash.replace('#', '')
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId)
      if (!el) return
      if (lenis) {
        lenis.scrollTo(el, { immediate: true })
      } else {
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
      }
    }, 60)
    return () => window.clearTimeout(timer)
  }, [location.hash, lenis])

  return (
    <TreatmentQuickViewProvider>
      <main>
        <Hero />
        <WhatWeTreatScreen />
        <ConsultationScreen />
        <DermatologistScreen />
        <LaserScreen />
        <SkinScreen />
        <HairScreen />
        <CosmeticScreen />
        <BeforeAfterScreen />
        <BeforeFirstVisitScreen />
        <VisitScreen />
      </main>
    </TreatmentQuickViewProvider>
  )
}
