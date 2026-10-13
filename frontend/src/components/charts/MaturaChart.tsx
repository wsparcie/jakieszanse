import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { MaturaStats } from '../../types'

interface MaturaDistributionProps {
  stat: MaturaStats
}

export function MaturaDistributionChart({ stat }: MaturaDistributionProps) {
  const data = [
    { label: 'P10', value: stat.p10Score },
    { label: 'P25', value: stat.p25Score },
    { label: 'Średnia', value: stat.avgScore },
    { label: 'P50', value: stat.p50Score },
    { label: 'P75', value: stat.p75Score },
    { label: 'P90', value: stat.p90Score },
  ].filter((d) => d.value != null)

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
        <XAxis
          dataKey="label"
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
        />
        <YAxis
          domain={[0, 100]}
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
          unit="%"
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #1e2d4a',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [`${value.toFixed(1)}%`]}
        />
        <ReferenceLine
          y={50}
          stroke="#d4a82a"
          strokeDasharray="4 2"
          label={{ value: '50%', fill: '#d4a82a', fontSize: 11 }}
        />
        <Bar
          dataKey="value"
          fill="#e05a3a"
          radius={[4, 4, 0, 0]}
          name="Wynik"
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

interface MaturaYearCompareProps {
  data: MaturaStats[]
}

export function MaturaYearCompareChart({ data }: MaturaYearCompareProps) {
  const chartData = data.map((s) => ({
    year: s.year.toString(),
    Średnia: s.avgScore,
    'Mediana (P50)': s.p50Score,
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
        <XAxis
          dataKey="year"
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
        />
        <YAxis
          domain={[0, 100]}
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
          unit="%"
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #1e2d4a',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [`${value?.toFixed(1)}%`]}
        />
        <Bar dataKey="Średnia" fill="#e05a3a" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Mediana (P50)" fill="#d4a82a" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
