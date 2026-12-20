export const CLINIC_WHATSAPP_URL = 'https://wa.me/message/PAREUTGTET7EB1'
export const CLINIC_TEL_URL = 'tel:+917264856882'

/**
 * Fixed bottom action bar on mobile (<768px) with Call and WhatsApp.
 * Height matches --mobile-bar-h (56px) reserved by <Screen>.
 */
export function MobileBar() {
  return (
    <nav
      aria-label="Quick contact"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[56px] bg-[var(--color-ink)] text-[var(--color-porcelain)] border-t border-[var(--hairline-light)] grid grid-cols-2"
    >
      <a
        href={CLINIC_TEL_URL}
        className="flex items-center justify-center text-base font-medium tracking-wide border-r border-[var(--hairline-light)] active:opacity-80"
      >
        Call
      </a>
      <a
        href={CLINIC_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center text-base font-medium tracking-wide text-[var(--color-apricot)] active:opacity-80"
      >
        WhatsApp
      </a>
    </nav>
  )
}
