import { useRef, useState } from 'react'
import {
  gsap,
  MOTION_EASE,
  prefersReducedMotion,
  useGSAP,
} from '../lib/gsap'
import { Screen } from './Screen'

interface FaqItem {
  question: string
  answer: string
}

const FAQS: FaqItem[] = [
  {
    question: 'Do I need an appointment?',
    answer: 'WhatsApp us to book.',
  },
  {
    question: 'What should I bring?',
    answer: 'Bring earlier prescriptions and a list of current medicines.',
  },
  {
    question: 'How do I pay?',
    answer: 'Pay at the clinic by debit card, Google Pay or NFC.',
  },
  {
    question: 'Is the clinic wheelchair accessible?',
    answer: 'Wheelchair accessible entrance.',
  },
  {
    question: 'How many sessions will I need?',
    answer:
      'The number of sessions depends on the condition and is discussed at consultation.',
  },
]

export function BeforeFirstVisitScreen() {
  const [activeIdx, setActiveIdx] = useState(0)
  const answerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = answerRef.current
      if (!el || prefersReducedMotion()) return

      gsap.fromTo(
        el,
        { clipPath: 'inset(0 0 100% 0)', y: 10, opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: MOTION_EASE.enter,
        },
      )
    },
    { dependencies: [activeIdx] },
  )

  const current = FAQS[activeIdx]

  return (
    <div className="relative">
      <Screen
        id="first-visit"
        theme="light"
        hairlineTop
        ariaLabel="Before your first visit"
      >
        {/* Top editorial bar */}
        <div className="flex items-center justify-between hairline-b pb-3">
          <span className="text-base uppercase tracking-[0.14em] text-[var(--color-clay)]">
            Before your first visit
          </span>
          <span className="text-base opacity-70">08</span>
        </div>

        {/* Asymmetric 12-col layout: 5 questions on left, fixed answer panel on right/bottom */}
        <div className="flex flex-col flex-1 gap-4 py-3 md:py-0 md:grid md:grid-cols-12 md:gap-x-10 md:items-center md:my-auto min-h-0">
          <div className="md:col-span-7 flex flex-col gap-3">
            <h2
              className="font-display leading-[1.04]"
              style={{ fontSize: 'var(--text-display-lg)' }}
            >
              Before your first visit
            </h2>

            <ul
              role="tablist"
              aria-label="First visit questions"
              className="border-t border-[var(--hairline-dark)]"
            >
              {FAQS.map((item, idx) => {
                const isSelected = idx === activeIdx
                return (
                  <li
                    key={item.question}
                    className="border-b border-[var(--hairline-dark)]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls="first-visit-answer-panel"
                      onClick={() => setActiveIdx(idx)}
                      className={`w-full min-h-[44px] text-left py-2 flex items-center justify-between gap-4 transition-none ${
                        isSelected
                          ? 'opacity-100 font-medium text-[var(--color-ink)]'
                          : 'opacity-65 hover:opacity-95'
                      }`}
                    >
                      <span className="text-base leading-snug">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`text-base shrink-0 text-[var(--color-clay)] ${
                          isSelected ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        —
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Fixed-height answer panel so screen height never changes */}
          <div
            id="first-visit-answer-panel"
            role="tabpanel"
            aria-live="polite"
            className="md:col-span-5 border border-[var(--hairline-dark)] p-5 md:p-6 flex-1 min-h-[132px] md:flex-none md:h-[210px] flex flex-col justify-between overflow-hidden"
          >
            <span className="text-base uppercase tracking-[0.12em] text-[var(--color-clay)]">
              0{activeIdx + 1} / 0{FAQS.length}
            </span>

            <div ref={answerRef} className="will-change-transform">
              <p className="font-display text-[1.6rem] md:text-[clamp(1.25rem,1.8vw+0.5vh,2rem)] leading-snug text-[var(--color-ink)]">
                {current.answer}
              </p>
            </div>

            <span className="text-base opacity-60">{current.question}</span>
          </div>
        </div>

        {/* Bottom hairline */}
        <div className="hairline-t pt-3 flex items-center justify-between text-base opacity-75">
          <span>Patient information</span>
          <span>Akola</span>
        </div>
      </Screen>
    </div>
  )
}
