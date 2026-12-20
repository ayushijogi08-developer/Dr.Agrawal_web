import type { ReactNode } from 'react'

export type ScreenTheme = 'light' | 'dark'

export interface ScreenProps {
  id?: string
  children: ReactNode
  /** Visual surface polarity used by the adaptive Header */
  theme?: ScreenTheme
  /** Optional background surface class override */
  surfaceClassName?: string
  /** Additional classes for the inner editorial container */
  className?: string
  /** Show 1px top hairline */
  hairlineTop?: boolean
  /** Show 1px bottom hairline */
  hairlineBottom?: boolean
  /** Accessible label for the section */
  ariaLabel?: string
}

/**
 * Enforces the Screen Rule:
 * - Exactly 100svh tall with overflow hidden (no inner scrolling, nothing cut off)
 * - Fluid padding using clamp() with both vw and vh
 * - Reserves bottom space on mobile for the fixed Call + WhatsApp bar
 */
export function Screen({
  id,
  children,
  theme = 'light',
  surfaceClassName,
  className = '',
  hairlineTop = false,
  hairlineBottom = false,
  ariaLabel,
}: ScreenProps) {
  const defaultSurface =
    theme === 'dark'
      ? 'bg-[var(--color-ink)] text-[var(--color-porcelain)]'
      : 'bg-[var(--color-porcelain)] text-[var(--color-ink)]'

  const topBorder = hairlineTop
    ? theme === 'dark'
      ? 'hairline-light-t'
      : 'hairline-t'
    : ''

  const bottomBorder = hairlineBottom
    ? theme === 'dark'
      ? 'hairline-light-b'
      : 'hairline-b'
    : ''

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      data-screen=""
      data-screen-theme={theme}
      className={`screen-root relative w-full h-[100svh] min-h-[100svh] max-h-[100svh] overflow-hidden flex flex-col justify-between ${
        surfaceClassName ?? defaultSurface
      } ${topBorder} ${bottomBorder}`}
      style={{
        paddingTop: 'var(--space-screen-top)',
        paddingBottom:
          'calc(var(--space-screen-bottom) + var(--mobile-bar-h))',
        paddingLeft: 'var(--space-gutter-x)',
        paddingRight: 'var(--space-gutter-x)',
      }}
    >
      <div className={`w-full h-full flex flex-col justify-between min-h-0 ${className}`}>
        {children}
      </div>
    </section>
  )
}
