interface ClinicLogoProps {
  className?: string
  /** Adds a subtle porcelain circular backing when placed on dark plum surfaces */
  onDark?: boolean
}

export function ClinicLogo({
  className = 'w-11 h-11',
  onDark = false,
}: ClinicLogoProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${
        onDark ? 'rounded-full bg-[#F3ECE4] p-1' : ''
      } ${className}`}
    >
      <img
        src="/logo.png"
        alt=""
        className="w-full h-full object-contain"
        decoding="async"
      />
    </span>
  )
}
