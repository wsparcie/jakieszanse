import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  ReferenceLine,
} from 'recharts'
import { EmploymentStats } from '../../types'

interface SalaryChartProps {
  stats: EmploymentStats[]
  title?: string
}

export function SalaryTrendChart({
  stats,
  title = 'Wynagrodzenia absolwentów (PLN / miesiąc)',
}: SalaryChartProps) {
  const data = stats.map((s) => ({
    year: s.year.toString(),
    Mediana: s.medianSalary,
    P25: s.p25Salary,
    P75: s.p75Salary,
  }))

  return (
    <div>
      {title && <h3 className="section-title">{title}</h3>}
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
          <XAxis
            dataKey="year"
            stroke="#6b7280"
            tick={{ fill: '#b0b8c8', fontSize: 12 }}
          />
          <YAxis
            stroke="#6b7280"
            tick={{ fill: '#b0b8c8', fontSize: 12 }}
            tickFormatter={(v) => `${v / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1a1a1a',
              border: '1px solid #1e2d4a',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
            formatter={(value: number) => [
              `${value?.toLocaleString('pl-PL')} PLN`,
              '',
            ]}
          />
          <Legend wrapperStyle={{ color: '#b0b8c8', fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="P25"
            stroke="#d4a82a"
            strokeWidth={2}
            dot={false}
            strokeDasharray="4 2"
          />
          <Line
            type="monotone"
            dataKey="Mediana"
            stroke="#e05a3a"
            strokeWidth={3}
            dot={{ fill: '#e05a3a', r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="P75"
            stroke="#b0b8c8"
            strokeWidth={2}
            dot={false}
            strokeDasharray="4 2"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

interface SalaryBarProps {
  p25?: number
  median?: number
  p75?: number
  p90?: number
}

export function SalaryBarChart({ p25, median, p75, p90 }: SalaryBarProps) {
  const data = [
    { percentyl: 'P25', wynagrodzenie: p25 },
    { percentyl: 'Mediana', wynagrodzenie: median },
    { percentyl: 'P75', wynagrodzenie: p75 },
    { percentyl: 'P90', wynagrodzenie: p90 },
  ].filter((d) => d.wynagrodzenie != null)

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
        <XAxis
          dataKey="percentyl"
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
        />
        <YAxis
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
          tickFormatter={(v) => `${v / 1000}k`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #1e2d4a',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [
            `${value?.toLocaleString('pl-PL')} PLN`,
          ]}
        />
        <Bar dataKey="wynagrodzenie" fill="#e05a3a" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
