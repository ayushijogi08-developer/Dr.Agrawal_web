import { useEffect, useRef } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '../../lib/gsap'

// 01 LASER: Dot grid with scanning beam
const COLS = 11
const ROWS = 7

export function LaserDotGrid({
  activeIndex,
  isVisible,
}: {
  activeIndex: number
  isVisible: boolean
}) {
  const dotRefs = useRef<(SVGCircleElement | null)[]>([])
  const beamLineRef = useRef<SVGLineElement>(null)

  useEffect(() => {
    const reduced = prefersReducedMotion()
    const dots = dotRefs.current
    const beam = beamLineRef.current

    if (reduced || !isVisible) {
      dots.forEach((dot, i) => {
        if (!dot) return
        const col = i % COLS
        const highlight = col === (activeIndex * 2 + 2) % COLS
        dot.style.opacity = highlight ? '0.95' : '0.22'
        dot.style.transform = highlight ? 'scale(1.45)' : 'scale(1)'
      })
      if (beam) beam.style.opacity = '0'
      return
    }

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = (now - start) * 0.001
      const scanPos = (t * 0.55) % 1

      if (beam) {
        if (activeIndex === 0) {
          const x = 16 + scanPos * 228
          beam.setAttribute('x1', String(x))
          beam.setAttribute('x2', String(x))
          beam.setAttribute('y1', '12')
          beam.setAttribute('y2', '168')
          beam.style.opacity = '0.65'
        } else if (activeIndex === 3) {
          const y = 16 + scanPos * 148
          beam.setAttribute('x1', '12')
          beam.setAttribute('x2', '248')
          beam.setAttribute('y1', String(y))
          beam.setAttribute('y2', String(y))
          beam.style.opacity = '0.65'
        } else {
          beam.style.opacity = '0'
        }
      }

      dots.forEach((dot, i) => {
        if (!dot) return
        const col = i % COLS
        const row = Math.floor(i / COLS)
        const nx = col / (COLS - 1)
        const ny = row / (ROWS - 1)

        let dist = 1
        if (activeIndex === 0) {
          dist = Math.abs(nx - scanPos)
        } else if (activeIndex === 1) {
          dist = Math.abs((nx + ny) * 0.5 - scanPos)
        } else if (activeIndex === 2) {
          const cx = nx - 0.5
          const cy = ny - 0.5
          dist = Math.abs(Math.sqrt(cx * cx + cy * cy) * 1.4 - scanPos)
        } else {
          dist = Math.abs(ny - scanPos)
        }

        const intensity = Math.max(0, 1 - dist / 0.22)
        dot.style.opacity = String(0.18 + intensity * 0.82)
        dot.style.transform = `scale(${1 + intensity * 0.65})`
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeIndex, isVisible])

  return (
    <svg
      viewBox="0 0 260 180"
      className="w-full h-full max-w-[380px] max-h-full overflow-visible"
    >
      <line
        ref={beamLineRef}
        x1="16"
        y1="12"
        x2="16"
        y2="168"
        stroke="#F2B48C"
        strokeWidth="1"
        opacity="0"
      />
      {Array.from({ length: COLS * ROWS }).map((_, idx) => {
        const col = idx % COLS
        const row = Math.floor(idx / COLS)
        const cx = 20 + col * 22
        const cy = 20 + row * 23
        return (
          <circle
            key={idx}
            ref={(el) => {
              dotRefs.current[idx] = el
            }}
            cx={cx}
            cy={cy}
            r="2.4"
            fill="#F2B48C"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              opacity: 0.22,
            }}
          />
        )
      })}
    </svg>
  )
}

// 02 SKIN: Abstract cross-section of skin layers
const TREATMENT_TO_LAYER = [1, 2, 1, 0, 0, 3, 2, 0]
const LAYERS = [
  { id: 'surface', d: 'M 10 38 C 75 28, 165 48, 250 36', baseY: 0, spreadY: -10 },
  { id: 'epidermal', d: 'M 10 72 C 85 84, 175 62, 250 74', baseY: 0, spreadY: -3 },
  { id: 'dermal', d: 'M 10 108 C 70 96, 180 120, 250 106', baseY: 0, spreadY: 4 },
  { id: 'subcutis', d: 'M 10 144 C 90 156, 170 132, 250 146', baseY: 0, spreadY: 11 },
]

export function SkinLayersVisual({
  activeIndex,
  isVisible,
}: {
  activeIndex: number
  isVisible: boolean
}) {
  const activeLayer = TREATMENT_TO_LAYER[activeIndex] ?? 0

  return (
    <svg
      viewBox="0 0 260 185"
      className="w-full h-full max-w-[380px] max-h-full overflow-visible"
    >
      {LAYERS.map((layer, idx) => {
        const isHighlighted = idx === activeLayer
        const translateY = isVisible ? layer.spreadY : layer.baseY
        return (
          <g
            key={layer.id}
            style={{
              transform: `translateY(${translateY}px)`,
              transition: 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <path
              d={layer.d}
              fill="none"
              stroke={isHighlighted ? '#A81F32' : '#231419'}
              strokeWidth={isHighlighted ? '2.5' : '1'}
              strokeOpacity={isHighlighted ? 1 : 0.3}
              strokeLinecap="round"
            />
            <path
              d={`${layer.d} L 250 172 L 10 172 Z`}
              fill={isHighlighted ? '#A81F32' : '#231419'}
              fillOpacity={isHighlighted ? 0.08 : 0.02}
            />
          </g>
        )
      })}
    </svg>
  )
}

// 03 HAIR: 60 swaying SVG strands bending away from pointer
const STRAND_COUNT = 60

export function HairStrandsVisual({
  activeIndex,
  isVisible,
}: {
  activeIndex: number
  isVisible: boolean
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 130,
    y: 90,
    active: false,
  })

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = svg.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      pointerRef.current = {
        x: ((clientX - rect.left) / rect.width) * 260,
        y: ((clientY - rect.top) / rect.height) * 180,
        active: true,
      }
    }

    const onPointerMove = (e: PointerEvent) =>
      updatePointer(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onLeave = () => {
      pointerRef.current.active = false
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('pointerleave', onLeave, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useEffect(() => {
    const paths = pathRefs.current
    const reduced = prefersReducedMotion()

    const renderStatic = () => {
      paths.forEach((p, i) => {
        if (!p) return
        const x = 14 + (i / (STRAND_COUNT - 1)) * 232
        const topY = 26 + Math.sin(i * 0.25) * 6
        p.setAttribute('d', `M ${x} 168 Q ${x + 4} 95 ${x + 6} ${topY}`)
      })
    }

    if (reduced || !isVisible) {
      renderStatic()
      return
    }

    let rafId = 0
    const start = performance.now()
    const bendOffsets = new Float32Array(STRAND_COUNT)

    const tick = (now: number) => {
      const t = (now - start) * 0.001
      const ptr = pointerRef.current
      const speed = 1.1 + activeIndex * 0.25

      paths.forEach((p, i) => {
        if (!p) return
        const baseX = 14 + (i / (STRAND_COUNT - 1)) * 232
        const topY = 24 + Math.sin(i * 0.28 + activeIndex) * 8

        const sway = Math.sin(t * speed + i * 0.22) * 5
        let targetRepel = 0

        if (ptr.active) {
          const dx = baseX - ptr.x
          const dy = 90 - ptr.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 75) {
            const force = (1 - dist / 75) * 26
            targetRepel = dx >= 0 ? force : -force
          }
        }

        bendOffsets[i] += (targetRepel - bendOffsets[i]) * 0.12
        const tipX = baseX + sway + bendOffsets[i]
        const ctrlX = baseX + (sway + bendOffsets[i]) * 0.45

        p.setAttribute('d', `M ${baseX} 168 Q ${ctrlX} 96 ${tipX} ${topY}`)
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeIndex, isVisible])

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 260 180"
      className="w-full h-full max-w-[380px] max-h-full overflow-visible"
    >
      {Array.from({ length: STRAND_COUNT }).map((_, i) => {
        const x = 14 + (i / (STRAND_COUNT - 1)) * 232
        return (
          <path
            key={i}
            ref={(el) => {
              pathRefs.current[i] = el
            }}
            d={`M ${x} 168 Q ${x + 4} 95 ${x + 6} 26`}
            fill="none"
            stroke="#F3ECE4"
            strokeWidth={i % 3 === 0 ? '1.25' : '0.85'}
            strokeOpacity={0.35 + (i % 4) * 0.14}
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )
}

// 04 COSMETIC: Eyebrow drawn stroke by stroke with DrawSVG
const BROW_STROKES = Array.from({ length: 22 }).map((_, i) => {
  const t = i / 21
  const x1 = 28 + t * 195
  const archY = 112 - Math.sin(t * Math.PI * 0.88) * 34 + t * 8
  const len = 24 - Math.abs(t - 0.45) * 14
  const angle = -0.95 + t * 1.15
  const x2 = x1 + Math.cos(angle) * len
  const y2 = archY + Math.sin(angle) * len
  const cx = (x1 + x2) * 0.5 + 3
  const cy = (archY + y2) * 0.5 - 4
  return `M ${x1.toFixed(1)} ${archY.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
})

export function EyebrowDrawVisual({
  activeIndex,
  isVisible,
}: {
  activeIndex: number
  isVisible: boolean
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const strokeRefs = useRef<(SVGPathElement | null)[]>([])

  useGSAP(
    () => {
      const paths = strokeRefs.current.filter(Boolean) as SVGPathElement[]
      if (paths.length === 0) return

      if (prefersReducedMotion()) {
        gsap.set(paths, { drawSVG: '100%' })
        return
      }

      if (!isVisible) {
        gsap.killTweensOf(paths)
        return
      }

      gsap.fromTo(
        paths,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          duration: 0.55,
          stagger: 0.045,
          ease: MOTION_EASE.enter,
        },
      )
    },
    { scope: svgRef, dependencies: [activeIndex, isVisible] },
  )

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 260 180"
      className="w-full h-full max-w-[380px] max-h-full overflow-visible"
    >
      <path
        d="M 24 114 Q 125 68 228 118"
        fill="none"
        stroke="#F2B48C"
        strokeWidth="0.75"
        strokeOpacity="0.28"
      />
      {BROW_STROKES.map((d, i) => (
        <path
          key={i}
          ref={(el) => {
            strokeRefs.current[i] = el
          }}
          d={d}
          fill="none"
          stroke="#F3ECE4"
          strokeWidth={i % 2 === 0 ? '1.35' : '0.95'}
          strokeOpacity={0.7 + (i % 3) * 0.1}
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

export function renderCategoryVisual(
  slug: 'laser' | 'skin' | 'hair' | 'cosmetic',
  activeIndex: number,
  isVisible: boolean,
) {
  switch (slug) {
    case 'laser':
      return <LaserDotGrid activeIndex={activeIndex} isVisible={isVisible} />
    case 'skin':
      return <SkinLayersVisual activeIndex={activeIndex} isVisible={isVisible} />
    case 'hair':
      return <HairStrandsVisual activeIndex={activeIndex} isVisible={isVisible} />
    case 'cosmetic':
      return <EyebrowDrawVisual activeIndex={activeIndex} isVisible={isVisible} />
  }
}
