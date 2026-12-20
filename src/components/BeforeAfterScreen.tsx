import { useCallback, useRef, useState } from 'react'
import { buildTreatmentWhatsAppUrl } from '../data/categories'
import { Screen } from './Screen'

/* ------------------------------------------------------------------
 * EDIT HERE: all tab names, image paths, alt text and info live in
 * this one array. Put your images in /public/photos/ with these names.
 * ------------------------------------------------------------------ */
interface BeforeAfterItem {
  id: string
  tab: string
  name: string
  before: string
  after: string
  beforeAlt: string
  afterAlt: string
  sessions: string
  results: string
}

const ITEMS: BeforeAfterItem[] = [
  {
    id: 'acne',
    tab: 'Acne',
    name: 'Acne treatment',
    before: '/photos/ba-acne-before.webp',
    after: '/photos/ba-acne-after.webp',
    beforeAlt: 'Before: active acne on the cheek',
    afterAlt: 'After: clearer skin',
    sessions: 'Several visits, a few weeks apart',
    results: 'Often visible in 6–8 weeks',
  },
  {
    id: 'pigmentation',
    tab: 'Pigmentation & melasma',
    name: 'Pigmentation and melasma',
    before: '/photos/ba-pigmentation-before.webp',
    after: '/photos/ba-pigmentation-after.webp',
    beforeAlt: 'Before: dark patches and uneven skin tone on the face',
    afterAlt: 'After: lighter patches and a more even skin tone',
    sessions: 'A course of sessions plus daily sun protection',
    results: 'Gradual, usually over 2–3 months',
  },
  {
    id: 'hair-prp',
    tab: 'Hair PRP',
    name: 'Hair PRP',
    before: '/photos/ba-hair-before.webp',
    after: '/photos/ba-hair-after.webp',
    beforeAlt: 'Before: thinning hair on the scalp',
    afterAlt: 'After: improved hair density',
    sessions: 'A series of sessions, about a month apart',
    results: 'Often visible after 3–4 months',
  },
  {
    id: 'laser-toning',
    tab: 'Laser toning',
    name: 'Laser toning',
    before: '/photos/ba-toning-before.webp',
    after: '/photos/ba-toning-after.webp',
    beforeAlt: 'Before: dull skin with an uneven texture',
    afterAlt: 'After: brighter, smoother-looking skin',
    sessions: 'Several sessions, spaced a few weeks apart',
    results: 'Often noticeable after 3–5 sessions',
  },
  {
    id: 'tattoo',
    tab: 'Tattoo removal',
    name: 'Laser tattoo removal',
    before: '/photos/ba-tattoo-before.webp',
    after: '/photos/ba-tattoo-after.webp',
    beforeAlt: 'Before: tattoo on the skin',
    afterAlt: 'After: tattoo visibly faded',
    sessions: 'Multiple sessions, several weeks apart',
    results: 'Fades gradually; depends on ink and depth',
  },
]

const DISCLAIMER =
  'Illustrative images. Results vary from person to person and depend on your skin, hair and treatment plan. Photos of real patients are shown only with written consent.'

function HandleArrows() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 6l-6 6 6 6M15 6l6 6-6 6"
        stroke="#A81F32"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 01-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24s-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z" />
    </svg>
  )
}

/** Image that shows a soft placeholder until the real photo exists. */
function BaImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="absolute inset-0 flex items-center justify-center bg-[var(--color-ink)]/10 text-base text-[var(--color-ink)]/55 text-center px-6"
      >
        Photo coming soon
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className="absolute inset-0 w-full h-full object-cover select-none"
    />
  )
}

function Compare({ item }: { item: BeforeAfterItem }) {
  const [pos, setPos] = useState(50)
  const boxRef = useRef<HTMLDivElement>(null)

  const move = useCallback((clientX: number) => {
    const box = boxRef.current
    if (!box) return
    const r = box.getBoundingClientRect()
    const p = ((clientX - r.left) / r.width) * 100
    setPos(Math.min(100, Math.max(0, p)))
  }, [])

  return (
    <div
      ref={boxRef}
      className="relative h-full aspect-[4/5] max-w-full rounded-[20px] overflow-hidden bg-[var(--color-ink)]/10 touch-pan-y cursor-ew-resize select-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e.clientX)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e.clientX)
      }}
    >
      {/* After sits underneath */}
      <BaImage src={item.after} alt={item.afterAlt} />

      {/* Before is clipped on top */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <BaImage src={item.before} alt={item.beforeAlt} />
      </div>

      <span className="absolute left-3 top-3 rounded-full bg-[var(--color-ink)]/70 text-[var(--color-porcelain)] text-base px-3 py-0.5 pointer-events-none">
        Before
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-[var(--color-ink)]/70 text-[var(--color-porcelain)] text-base px-3 py-0.5 pointer-events-none">
        After
      </span>

      {/* Divider line and handle */}
      <div
        className="absolute top-0 bottom-0 w-px bg-white pointer-events-none"
        style={{ left: `${pos}%` }}
        aria-hidden="true"
      >
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow-md flex items-center justify-center">
          <HandleArrows />
        </span>
      </div>

      {/* Keyboard access */}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Before and after comparison: ${item.name}`}
        className="sr-only"
      />
    </div>
  )
}

export function BeforeAfterScreen() {
  const [activeId, setActiveId] = useState(ITEMS[0].id)
  const item = ITEMS.find((i) => i.id === activeId) ?? ITEMS[0]

  return (
    <Screen id="results" theme="light" ariaLabel="Before and after results">
      <div className="flex flex-col h-full min-h-0 gap-3 md:gap-5">
        <div>
          <h2
            className="font-display leading-[1.05]"
            style={{ fontSize: 'var(--text-display-md)' }}
          >
            Real care, visible progress.
          </h2>
          <p className="hidden md:block mt-2 text-base opacity-75 max-w-[60ch]">
            A look at the kind of change our treatments aim for. Every skin and
            scalp responds differently.
          </p>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-2 overflow-x-auto shrink-0 -mx-1 px-1 pb-1"
          style={{ scrollbarWidth: 'none' }}
        >
          {ITEMS.map((t) => {
            const on = t.id === activeId
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveId(t.id)}
                className={`shrink-0 min-h-[44px] px-4 rounded-full border text-base cursor-pointer transition-colors duration-200 motion-reduce:transition-none ${
                  on
                    ? 'bg-[var(--color-clay)] border-[var(--color-clay)] text-[var(--color-porcelain)] font-medium'
                    : 'border-[var(--hairline-dark)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
                }`}
              >
                {t.tab}
              </button>
            )
          })}
        </div>

        {/* Slider + info card */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row md:items-center md:justify-center gap-4 md:gap-12">
          <div className="flex-1 md:flex-none min-h-0 md:h-full flex justify-center">
            <Compare key={item.id} item={item} />
          </div>

          <div className="shrink-0 md:w-[22rem] rounded-[4px] bg-[var(--color-ink)]/[0.045] p-4 md:p-6">
            <h3
              className="font-display leading-tight"
              style={{ fontSize: 'var(--text-display-md)' }}
            >
              {item.name}
            </h3>
            <p className="mt-2 text-base leading-snug">
              <span className="font-medium text-[var(--color-clay)]">
                Typical sessions:{' '}
              </span>
              {item.sessions}
            </p>
            <p className="mt-1 text-base leading-snug">
              <span className="font-medium text-[var(--color-clay)]">
                Typical time to results:{' '}
              </span>
              {item.results}
            </p>
            <a
              href={buildTreatmentWhatsAppUrl(item.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 md:mt-4 inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 rounded-full text-base font-medium bg-[var(--color-clay)] text-[var(--color-porcelain)] hover:bg-[var(--color-ink)] transition-colors duration-200 motion-reduce:transition-none"
            >
              <WhatsAppIcon />
              Book a consultation
            </a>
          </div>
        </div>

        <p className="shrink-0 text-[0.8125rem] leading-snug opacity-65 max-w-[80ch]">
          {DISCLAIMER}
        </p>
      </div>
    </Screen>
  )
}
