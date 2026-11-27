import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { MaturaStats } from '../../types'
import { AXIS, ChartEmpty, GRID, SERIES, TooltipCard } from './theme'

/** Percentiles of one exam: what share of takers scored at most this much. */
export function MaturaDistributionChart({ stat }: { stat: MaturaStats }) {
  const data = [
    { label: '10%', value: stat.p10Score },
    { label: '25%', value: stat.p25Score },
    { label: '50%', value: stat.p50Score },
    { label: '75%', value: stat.p75Score },
    { label: '90%', value: stat.p90Score },
  ].filter((d) => d.value !== null && d.value !== undefined)

  if (data.length === 0) return <ChartEmpty height={208} />

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} strokeDasharray="4 4" />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: '#1e2d45' }} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={40} domain={[0, 100]} unit="%" />
          <Tooltip
            cursor={{ fill: 'rgba(30,45,69,0.06)' }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipCard
                  title={`Centyl ${label}`}
                  rows={[[`${label} zdających ma najwyżej`, `${payload[0].value}%`, SERIES[1]]]}
                />
              ) : null
            }
          />
          {stat.avgScore != null && (
            <ReferenceLine
              y={stat.avgScore}
              stroke="#1e2d45"
              strokeDasharray="6 4"
              label={{ value: `średnia ${stat.avgScore.toFixed(0)}%`, fill: '#1e2d45', fontSize: 12, position: 'insideTopRight' }}
            />
          )}
          <Bar dataKey="value" fill={SERIES[1]} radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
