// Shared chart styling. Categorical order validated against the cream surface (#fff8ec):
// lightness band, chroma, colour-blind separation and 3:1 contrast all pass.
export const SERIES = ['#e4532f', '#2e8fcf', '#8a4fa3', '#a8800f'] as const

export const AXIS = { fill: '#4f5670', fontSize: 12 }
export const GRID = 'rgba(30, 45, 69, 0.12)'

/** Tooltip box in the theme; rows are [label, value, colour?]. */
export function TooltipCard({
  title,
  rows,
}: {
  title: React.ReactNode
  rows: [React.ReactNode, React.ReactNode, string?][]
}) {
  return (
    <div className="rounded-2xl border-2 border-navy-800 bg-cream-50 px-3 py-2 text-sm shadow-retro-sm">
      <p className="font-semibold text-navy-800">{title}</p>
      {rows.map(([label, value, color], i) => (
        <p key={i} className="mt-0.5 flex items-center gap-2 text-ink">
          {color && <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: color }} />}
          <span className="text-steel-600">{label}</span>
          <span className="ml-auto font-semibold">{value}</span>
        </p>
      ))}
    </div>
  )
}
