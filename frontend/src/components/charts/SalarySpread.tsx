import { pln } from '../../lib/format'
import { ChartEmpty } from './theme'

/**
 * Where graduates' pay falls: ELA publishes the quintile boundaries (20, 40, 60, 80 % of
 * graduates earn less than these) and the median. Drawn as one bar on a shared scale.
 */
export function SalarySpread({
  q1,
  q2,
  median,
  q3,
  q4,
}: {
  q1?: number | null
  q2?: number | null
  median?: number | null
  q3?: number | null
  q4?: number | null
}) {
  if (!q1 || !q4) return <ChartEmpty height={120} message="Brak danych o rozkładzie zarobków" />
  const max = q4 * 1.15
  const at = (v: number) => `${(v / max) * 100}%`
  const marks: [string, number | null | undefined][] = [
    ['20%', q1],
    ['40%', q2],
    ['60%', q3],
    ['80%', q4],
  ]

  return (
    <figure>
      <div className="relative mt-8 h-6 rounded-full bg-cream-200">
        <div
          className="absolute inset-y-0 rounded-full bg-tomato-500/25"
          style={{ left: at(q1), width: `calc(${at(q4)} - ${at(q1)})` }}
        />
        {q2 && q3 && (
          <div
            className="absolute inset-y-0 bg-tomato-500/60"
            style={{ left: at(q2), width: `calc(${at(q3)} - ${at(q2)})` }}
          />
        )}
        {median && (
          <div className="absolute -inset-y-2 w-1 rounded-full bg-navy-800" style={{ left: at(median) }}>
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-navy-800">
              mediana {pln(median)}
            </span>
          </div>
        )}
      </div>
      <ul className="relative mt-2 h-10 text-xs text-steel-600">
        {marks.map(([label, value]) =>
          value ? (
            <li key={label} className="absolute -translate-x-1/2 text-center" style={{ left: at(value) }}>
              <span className="block font-semibold text-navy-800">{pln(value)}</span>
              {label}
            </li>
          ) : null,
        )}
      </ul>
      <figcaption className="text-xs text-steel-600">
        Tyle zarabia mniej niż 20, 40, 60 i 80% absolwentów (średnie miesięczne wynagrodzenie brutto).
      </figcaption>
    </figure>
  )
}
