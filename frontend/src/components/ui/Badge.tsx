import { clsx } from 'clsx'

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'brand'

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-surface-600 text-gray-300',
  success: 'bg-green-900/50 text-green-400 border border-green-800/50',
  warning: 'bg-yellow-900/50 text-yellow-400 border border-yellow-800/50',
  danger: 'bg-red-900/50 text-red-400 border border-red-800/50',
  info: 'bg-blue-900/50 text-blue-400 border border-blue-800/50',
  brand: 'bg-brand-900/50 text-brand-300 border border-brand-800/50',
}

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({
  children,
  variant = 'default',
  className,
}: BadgeProps) {
  return (
    <span className={clsx('badge', variantClasses[variant], className)}>
      {children}
    </span>
  )
}

// Specific badges

export function LevelBadge({ level }: { level: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    BACHELOR: { label: 'Inżynierskie / Licencjackie', variant: 'info' },
    MASTER: { label: 'Magisterskie', variant: 'brand' },
    PHD: { label: 'Doktoranckie', variant: 'brand' },
    UNIFIED: { label: 'Jednolite magisterskie', variant: 'success' },
    POSTGRADUATE: { label: 'Podyplomowe', variant: 'default' },
  }
  const { label, variant } = map[level] ?? { label: level, variant: 'default' }
  return <Badge variant={variant}>{label}</Badge>
}

export function ModeBadge({ mode }: { mode: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    STATIONARY: { label: 'Stacjonarne', variant: 'success' },
    ONLINE: { label: 'Online', variant: 'info' },
    EVENING: { label: 'Wieczorowe', variant: 'warning' },
    EXTRAMURAL: { label: 'Zaoczne', variant: 'warning' },
  }
  const { label, variant } = map[mode] ?? { label: mode, variant: 'default' }
  return <Badge variant={variant}>{label}</Badge>
}

export function UniTypeBadge({ type }: { type: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    PUBLIC: { label: 'Publiczna', variant: 'success' },
    PRIVATE: { label: 'Prywatna', variant: 'info' },
    CHURCH: { label: 'Kościelna', variant: 'default' },
    MILITARY: { label: 'Wojskowa', variant: 'warning' },
  }
  const { label, variant } = map[type] ?? { label: type, variant: 'default' }
  return <Badge variant={variant}>{label}</Badge>
}

export function ChanceBadge({ chance }: { chance: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    high: { label: 'Wysokie szanse', variant: 'success' },
    medium: { label: 'Średnie szanse', variant: 'warning' },
    low: { label: 'Niskie szanse', variant: 'danger' },
    'very-low': { label: 'Bardzo niskie', variant: 'danger' },
  }
  const { label, variant } = map[chance] ?? {
    label: chance,
    variant: 'default',
  }
  return <Badge variant={variant}>{label}</Badge>
}
