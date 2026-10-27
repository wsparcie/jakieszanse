import { clsx } from 'clsx'
import { LEVEL_LABELS, MODE_LABELS, TYPE_LABELS } from '../../lib/format'

type BadgeVariant = 'navy' | 'cream' | 'tomato' | 'mustard' | 'steel' | 'green'

const variantClasses: Record<BadgeVariant, string> = {
  navy: 'bg-navy-800 text-cream-50',
  cream: 'border border-navy-800/30 bg-cream-50 text-navy-800',
  tomato: 'bg-tomato-600 text-white',
  mustard: 'bg-mustard-400 text-ink',
  steel: 'bg-steel-200 text-navy-800',
  green: 'bg-[#dcebd2] text-[#2f5d1f]',
}

export function Badge({
  children,
  variant = 'cream',
  className,
  title,
}: {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
  title?: string
}) {
  return (
    <span className={clsx('badge', variantClasses[variant], className)} title={title}>
      {children}
    </span>
  )
}

export function LevelBadge({ level }: { level: string }) {
  return <Badge variant="navy">{LEVEL_LABELS[level] ?? level}</Badge>
}

export function ModeBadge({ mode }: { mode: string }) {
  return <Badge variant={mode === 'STATIONARY' ? 'mustard' : 'steel'}>{MODE_LABELS[mode] ?? mode}</Badge>
}

export function UniTypeBadge({ type }: { type: string }) {
  return <Badge variant={type === 'PUBLIC' ? 'green' : 'steel'}>{TYPE_LABELS[type] ?? type}</Badge>
}

const CHANCES: Record<string, { label: string; variant: BadgeVariant }> = {
  high: { label: 'Wysokie szanse', variant: 'green' },
  medium: { label: 'Średnie szanse', variant: 'mustard' },
  low: { label: 'Niskie szanse', variant: 'tomato' },
  'very-low': { label: 'Bardzo niskie', variant: 'tomato' },
}

export function ChanceBadge({ chance }: { chance: string }) {
  const { label, variant } = CHANCES[chance] ?? { label: chance, variant: 'cream' }
  return <Badge variant={variant}>{label}</Badge>
}

/** Marks numbers that are not from ELA (thresholds, limits, applicants, events...). */
export function SampleBadge() {
  return (
    <Badge variant="steel" title="ELA nie publikuje tych danych; to przykładowe wartości">
      dane przykładowe
    </Badge>
  )
}
