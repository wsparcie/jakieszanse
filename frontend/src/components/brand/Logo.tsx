import { useId } from 'react'
import { clsx } from 'clsx'

const BANDS = ['#5ea53f', '#f2922c', '#e4532f', '#8a4fa3', '#2e8fcf']

/** A disc cut into the five stripe bands: the app's mark (also the favicon). */
export function StripeMark({ className }: { className?: string }) {
  // Each mark needs its own clip id; several marks share a page (sidebar, spinner).
  const clip = `stripe-disc-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx="20" cy="20" r="20" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {BANDS.map((color, i) => (
          // 8 units per band with a 1.4 unit gap: the gaps show the background through.
          <rect key={color} x="0" y={i * 8} width="40" height="6.6" fill={color} />
        ))}
      </g>
      {/* The "hole": a rising arc, the chance going up */}
      <path d="M11 27 Q20 9 29 27" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ inverted = false, compact = false }: { inverted?: boolean; compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <StripeMark className={clsx('h-10 w-10 shrink-0', inverted ? 'text-navy-800' : 'text-cream-100')} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={clsx(
              'font-display text-2xl font-black tracking-tight',
              inverted ? 'text-cream-50' : 'text-tomato-600',
            )}
          >
            jakie szanse
          </span>
          <span className={clsx('mt-1 text-[0.7rem] font-semibold', inverted ? 'text-mustard-300' : 'text-navy-700')}>
            przewodnik po studiach
          </span>
        </span>
      )}
    </span>
  )
}
