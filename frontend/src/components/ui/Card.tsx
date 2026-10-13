import { clsx } from 'clsx'

interface CardProps {
  className?: string
  children: React.ReactNode
  onClick?: () => void
  hover?: boolean
}

export function Card({ className, children, onClick, hover }: CardProps) {
  return (
    <div
      className={clsx(
        'card',
        hover &&
          'cursor-pointer hover:border-brand-500/50 hover:bg-surface-700 transition-colors duration-200',
        className,
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  icon?: React.ReactNode
  trend?: 'up' | 'down' | 'neutral'
  className?: string
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  trend,
  className,
}: StatCardProps) {
  const trendColor =
    trend === 'up'
      ? 'text-green-400'
      : trend === 'down'
        ? 'text-red-400'
        : 'text-gray-400'

  return (
    <div className={clsx('card', className)}>
      <div className="flex justify-between items-start">
        <div>
          <p className="stat-label">{label}</p>
          <p className={clsx('stat-value mt-1', trend && trendColor)}>
            {value}
          </p>
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        {icon && (
          <div className="p-2 bg-brand-900/30 rounded-lg text-brand-400">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
