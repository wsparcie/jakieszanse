import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AXIS, ChartEmpty, GRID, SERIES, TooltipCard } from './theme'

interface Point {
  label: string | number
  value: number | null
}

/** One measure over time (one series: the title names it, no legend). */
export function TrendChart({
  data,
  format,
  axisFormat = format,
  color = SERIES[0],
  valueLabel,
  height = 220,
  kind = 'line',
}: {
  data: Point[]
  format: (v: number) => string
  /** Shorter labels for the axis ticks; defaults to `format` */
  axisFormat?: (v: number) => string
  color?: string
  valueLabel: string
  height?: number
  kind?: 'line' | 'bar'
}) {
  const points = data.filter((d) => d.value !== null)
  if (points.length === 0) return <ChartEmpty height={height} />

  const tooltip = (
    <Tooltip
      cursor={kind === 'bar' ? { fill: 'rgba(30,45,69,0.06)' } : { stroke: GRID, strokeWidth: 2 }}
      content={({ active, payload, label }) =>
        active && payload?.length ? (
          <TooltipCard title={label} rows={[[valueLabel, format(payload[0].value as number), color]]} />
        ) : null
      }
    />
  )
  const axes = (
    <>
      <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="4 4" />
      <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: '#1e2d45' }} />
      <YAxis
        tick={AXIS}
        tickLine={false}
        axisLine={false}
        width={64}
        tickFormatter={(v) => axisFormat(v)}
        domain={kind === 'bar' ? [0, 'auto'] : ['auto', 'auto']}
      />
    </>
  )

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {kind === 'bar' ? (
          <BarChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            {axes}
            {tooltip}
            <Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} maxBarSize={44} />
          </BarChart>
        ) : (
          <LineChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            {axes}
            {tooltip}
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2.5}
              dot={{ r: 4, fill: color, stroke: '#fff8ec', strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

/** Up to four programmes over the same years; legend plus colour dots in the tooltip. */
export function MultiTrendChart({
  years,
  series,
  format,
  axisFormat = format,
  height = 260,
}: {
  years: number[]
  series: { name: string; values: Map<number, number | null> }[]
  format: (v: number) => string
  axisFormat?: (v: number) => string
  height?: number
}) {
  const data = years.map((year) => {
    const row: Record<string, number | null> = { year }
    series.forEach((s, i) => (row[`s${i}`] = s.values.get(year) ?? null))
    return row
  })

  const hasData = series.some((s) => [...s.values.values()].some((v) => v !== null && v !== undefined))
  if (!hasData) return <ChartEmpty height={height} />

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {series.map((s, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="inline-block h-1 w-5 rounded-full" style={{ background: SERIES[i] }} />
            <span className="text-navy-800">{s.name}</span>
          </li>
        ))}
      </ul>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="4 4" />
            <XAxis dataKey="year" tick={AXIS} tickLine={false} axisLine={{ stroke: '#1e2d45' }} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} width={64} tickFormatter={(v) => axisFormat(v)} />
            <Tooltip
              cursor={{ stroke: GRID, strokeWidth: 2 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <TooltipCard
                    title={label}
                    rows={payload.map((p) => {
                      const i = Number(String(p.dataKey).slice(1))
                      return [series[i]?.name, format(p.value as number), SERIES[i]]
                    })}
                  />
                ) : null
              }
            />
            {series.map((s, i) => (
              <Line
                key={i}
                type="monotone"
                dataKey={`s${i}`}
                name={s.name}
                stroke={SERIES[i]}
                strokeWidth={2.5}
                connectNulls
                dot={{ r: 3.5, fill: SERIES[i], stroke: '#fff8ec', strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
