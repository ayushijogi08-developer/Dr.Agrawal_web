import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

interface RouteMeta {
  title: string
  description: string
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: "Dr. Agrawal's Advance Skin, Hair And Laser Clinic — Akola",
    description:
      'Skin, hair and laser care in Akola, since 2010. Consultations with Dr. Poonam Agrawal on ZP Road, Akola.',
  },
  '/laser': {
    title: "Laser Procedures — Dr. Agrawal's Clinic, Akola",
    description:
      'Information on laser hair removal, skin rejuvenation, tattoo removal, and pigmentation reduction at Dr. Agrawal’s Clinic, Akola.',
  },
  '/skin': {
    title: "Skin Care — Dr. Agrawal's Clinic, Akola",
    description:
      'Clinical skin care for acne and scars, keloids, melasma, skin allergies, chemical peels, dermal fillers, and medical facials in Akola.',
  },
  '/hair': {
    title: "Hair & Scalp Care — Dr. Agrawal's Clinic, Akola",
    description:
      'Trichology consultations for hair fall, postpartum and female pattern hair loss, mesotherapy, and hair restoration in Akola.',
  },
  '/cosmetic': {
    title: "Cosmetic Procedures — Dr. Agrawal's Clinic, Akola",
    description:
      'Eyebrow microblending, cosmetic surgery consultations, and body contouring assessments at Dr. Agrawal’s Clinic, Akola.',
  },
  '/visit': {
    title: "Visit & Hours — Dr. Agrawal's Clinic, Akola",
    description:
      'Address on ZP Road, Akola, clinic hours (Mon–Sat 11 AM–8 PM), phone +91 72648 56882, and directions.',
  },
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  )
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function PageHead() {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? ROUTE_META['/']
    document.title = meta.title
    setMetaTag('name', 'description', meta.description)
    setMetaTag('property', 'og:title', meta.title)
    setMetaTag('property', 'og:description', meta.description)
  }, [pathname])

  return null
}
