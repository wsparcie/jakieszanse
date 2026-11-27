import { clsx } from 'clsx'

/** Five thin bands under a heading: the theme's 70s stripe motif. */
export function StripeRule({ className }: { className?: string }) {
  return (
    <div className={clsx('flex h-2 w-28 overflow-hidden rounded-full', className)} aria-hidden="true">
      <span className="flex-1 bg-stripe-green" />
      <span className="flex-1 bg-stripe-orange" />
      <span className="flex-1 bg-stripe-red" />
      <span className="flex-1 bg-stripe-purple" />
      <span className="flex-1 bg-stripe-blue" />
    </div>
  )
}

export function PageHeader({
  title,
  lead,
  kicker,
  actions,
}: {
  title: React.ReactNode
  lead?: React.ReactNode
  kicker?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {kicker && <div className="mb-2 flex flex-wrap items-center gap-2">{kicker}</div>}
        <h1 className="page-title">{title}</h1>
        <StripeRule className="mt-3" />
        {lead && <p className="mt-3 text-base text-steel-600">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function Section({
  title,
  action,
  children,
  className,
  id,
}: {
  title: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  id?: string
}) {
  return (
    <section id={id} className={clsx('card', className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  /** Coloured band on the left: which stripe this number belongs to */
  tone?: 'green' | 'orange' | 'red' | 'purple' | 'blue'
  className?: string
}

const TONES = {
  green: 'before:bg-stripe-green',
  orange: 'before:bg-stripe-orange',
  red: 'before:bg-stripe-red',
  purple: 'before:bg-stripe-purple',
  blue: 'before:bg-stripe-blue',
}

export function StatCard({ label, value, sub, tone = 'red', className }: StatCardProps) {
  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-3xl border-2 border-navy-800 bg-cream-50 py-4 pl-6 pr-4',
        'before:absolute before:inset-y-0 before:left-0 before:w-2',
        TONES[tone],
        className,
      )}
    >
      <p className="stat-label">{label}</p>
      <p className="stat-value mt-1">{value}</p>
      {sub && <div className="mt-1 text-sm text-steel-600">{sub}</div>}
    </div>
  )
}

/** A change next to a number: green when it is good news, tomato when it is not. */
export function Delta({ value, good }: { value: string | null; good: boolean | null }) {
  if (!value) return null
  return (
    <span
      className={clsx(
        'font-semibold',
        good === null ? 'text-steel-600' : good ? 'text-[#3f7a29]' : 'text-tomato-700',
      )}
    >
      {value}
    </span>
  )
}

/**
 * The source and "as of" year under a chart, so a number is never shown without its origin.
 * Pass the years present in the data; the newest is shown as the as-of year.
 */
export function DataSource({
  years,
  source = 'ELA (Ekonomiczne Losy Absolwentów), MNiSW',
  sample = false,
}: {
  years?: Array<number | null | undefined>
  source?: string
  sample?: boolean
}) {
  const valid = (years ?? []).filter((y): y is number => typeof y === 'number')
  const latest = valid.length ? Math.max(...valid) : null
  return (
    <p className="mt-3 text-xs text-steel-600">
      Źródło: {source}.
      {sample
        ? ' Dane przykładowe — ELA nie publikuje tych wartości.'
        : latest
          ? ` Dane za ${latest} r.`
          : ' Brak danych dla tego zestawienia.'}
    </p>
  )
}
