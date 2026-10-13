import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'

interface EmploymentBarProps {
  data: Array<{
    name: string
    unemploymentRisk?: number
    workingInFirstYearPct?: number
    medianSalary?: number
  }>
}

export function EmploymentComparisonChart({ data }: EmploymentBarProps) {
  const normalized = data.map((d) => ({
    name: d.name,
    'Ryzyko bezrobocia (%)':
      d.unemploymentRisk != null
        ? +(d.unemploymentRisk * 100).toFixed(1)
        : null,
    'Pracujący po 1. roku (%)':
      d.workingInFirstYearPct != null
        ? +(d.workingInFirstYearPct * 100).toFixed(1)
        : null,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={normalized} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
        <XAxis
          type="number"
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 11 }}
        />
        <YAxis
          dataKey="name"
          type="category"
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 11 }}
          width={160}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1a1a1a',
            border: '1px solid #1e2d4a',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [`${value}%`]}
        />
        <Bar
          dataKey="Pracujący po 1. roku (%)"
          fill="#4ade80"
          radius={[0, 4, 4, 0]}
        />
        <Bar
          dataKey="Ryzyko bezrobocia (%)"
          fill="#f87171"
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

interface DropoutChartProps {
  stats: Array<{ year: number; completionRate?: number; dropoutRate?: number }>
}

export function DropoutRateChart({ stats }: DropoutChartProps) {
  const data = stats.map((s) => ({
    year: s.year.toString(),
    'Ukończenie (%)':
      s.completionRate != null ? +(s.completionRate * 100).toFixed(1) : null,
    'Dropout (%)':
      s.dropoutRate != null ? +(s.dropoutRate * 100).toFixed(1) : null,
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
        <XAxis
          dataKey="year"
          stroke="#6b7280"
          tick={{ fill: '#b0b8c8', fontSize: 12 }}
        />
        <YAxis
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
          formatter={(value: number) => [`${value}%`]}
        />
        <Bar dataKey="Ukończenie (%)" fill="#4ade80" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Dropout (%)" fill="#f87171" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
