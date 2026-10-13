import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { TrendingUp, Briefcase, Award, Users } from 'lucide-react'
import { statisticsApi } from '../api/statistics'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { Link } from 'react-router-dom'

const TABS = [
  { key: 'salary', label: 'Najwyższe zarobki', icon: TrendingUp },
  { key: 'employment', label: 'Zatrudnialność', icon: Briefcase },
  { key: 'completion', label: 'Ukończenie', icon: Award },
] as const

type TabKey = (typeof TABS)[number]['key']

export default function Statistics() {
  const [activeTab, setActiveTab] = useState<TabKey>('salary')

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['stats-overview'],
    queryFn: statisticsApi.getOverview,
    staleTime: 1000 * 60 * 10,
  })

  const { data: salaryRanking, isLoading: salaryLoading } = useQuery({
    queryKey: ['stats-salary'],
    queryFn: () => statisticsApi.getSalaryRanking(25),
    enabled: activeTab === 'salary',
    staleTime: 1000 * 60 * 5,
  })

  const { data: employmentRanking, isLoading: employmentLoading } = useQuery({
    queryKey: ['stats-employment'],
    queryFn: () => statisticsApi.getEmploymentRanking(25),
    enabled: activeTab === 'employment',
    staleTime: 1000 * 60 * 5,
  })

  const { data: completionRanking, isLoading: completionLoading } = useQuery({
    queryKey: ['stats-completion'],
    queryFn: () => statisticsApi.getCompletionRanking(25),
    enabled: activeTab === 'completion',
    staleTime: 1000 * 60 * 5,
  })

  const isLoading =
    (activeTab === 'salary' && salaryLoading) ||
    (activeTab === 'employment' && employmentLoading) ||
    (activeTab === 'completion' && completionLoading)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Statystyki</h1>
        <p className="text-gray-400">
          Rankingi i zestawienia kierunków i uczelni
        </p>
      </div>

      {/* Overview cards */}
      {overviewLoading
        ? null
        : overview && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Uczelnie',
                  value: overview.universities,
                  icon: Users,
                  color: 'text-brand-400',
                },
                {
                  label: 'Kierunki',
                  value: overview.fieldsOfStudy,
                  icon: Award,
                  color: 'text-accent-500',
                },
                {
                  label: 'Programy',
                  value: overview.programs,
                  icon: Briefcase,
                  color: 'text-green-400',
                },
                {
                  label: 'Avg mediana płacy',
                  value: overview.avgMedianSalary
                    ? `${Math.round(overview.avgMedianSalary).toLocaleString('pl-PL')} zł`
                    : '—',
                  icon: TrendingUp,
                  color: 'text-yellow-400',
                },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card">
                  <div className="flex items-center gap-3 mb-1">
                    <Icon className={`w-5 h-5 ${color}`} />
                    <span className="text-gray-400 text-sm">{label}</span>
                  </div>
                  <div className={`text-2xl font-bold ${color}`}>
                    {typeof value === 'number'
                      ? value.toLocaleString('pl-PL')
                      : value}
                  </div>
                </div>
              ))}
            </div>
          )}

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-800 rounded-lg p-1 w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === key ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Rankings */}
      <div className="card">
        {isLoading ? (
          <PageLoader />
        ) : activeTab === 'salary' && salaryRanking ? (
          <RankingTable
            rows={salaryRanking}
            columns={[
              {
                key: 'fieldName',
                label: 'Kierunek',
                render: (r) => (
                  <FieldLink name={r.fieldName} slug={r.fieldSlug} />
                ),
              },
              {
                key: 'universityName',
                label: 'Uczelnia',
                render: (r) => (
                  <UniLink name={r.universityName} slug={r.universitySlug} />
                ),
              },
              {
                key: 'medianSalary',
                label: 'Mediana płacy',
                render: (r) => (
                  <span className="text-green-400 font-medium">
                    {r.medianSalary
                      ? `${Math.round(r.medianSalary).toLocaleString('pl-PL')} zł`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
              {
                key: 'p75Salary',
                label: 'P75',
                render: (r) => (
                  <span className="text-gray-300">
                    {r.p75Salary
                      ? `${Math.round(r.p75Salary).toLocaleString('pl-PL')} zł`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
              {
                key: 'relativeWageIndex',
                label: 'Wskaźnik płacy',
                render: (r) => (
                  <span className="text-gray-300">
                    {r.relativeWageIndex?.toFixed(2) ?? '—'}
                  </span>
                ),
                align: 'right',
              },
            ]}
          />
        ) : activeTab === 'employment' && employmentRanking ? (
          <RankingTable
            rows={employmentRanking}
            columns={[
              {
                key: 'fieldName',
                label: 'Kierunek',
                render: (r) => (
                  <FieldLink name={r.fieldName} slug={r.fieldSlug} />
                ),
              },
              {
                key: 'universityName',
                label: 'Uczelnia',
                render: (r) => (
                  <UniLink name={r.universityName} slug={r.universitySlug} />
                ),
              },
              {
                key: 'workingInFirstYearPct',
                label: 'Praca po roku',
                render: (r) => (
                  <span className="text-brand-400 font-medium">
                    {r.workingInFirstYearPct
                      ? `${(r.workingInFirstYearPct * 100).toFixed(1)}%`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
              {
                key: 'unemploymentRisk',
                label: 'Ryzyko bezrobocia',
                render: (r) => (
                  <span
                    className={
                      r.unemploymentRisk < 0.05
                        ? 'text-green-400'
                        : r.unemploymentRisk < 0.1
                          ? 'text-yellow-400'
                          : 'text-red-400'
                    }
                  >
                    {r.unemploymentRisk
                      ? `${(r.unemploymentRisk * 100).toFixed(1)}%`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
              {
                key: 'avgJobSearchTimeMonths',
                label: 'Czas szukania',
                render: (r) => (
                  <span className="text-gray-300">
                    {r.avgJobSearchTimeMonths
                      ? `${r.avgJobSearchTimeMonths.toFixed(1)} mies.`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
            ]}
          />
        ) : activeTab === 'completion' && completionRanking ? (
          <RankingTable
            rows={completionRanking}
            columns={[
              {
                key: 'fieldName',
                label: 'Kierunek',
                render: (r) => (
                  <FieldLink name={r.fieldName} slug={r.fieldSlug} />
                ),
              },
              {
                key: 'universityName',
                label: 'Uczelnia',
                render: (r) => (
                  <UniLink name={r.universityName} slug={r.universitySlug} />
                ),
              },
              {
                key: 'completionRate',
                label: 'Wskaźnik ukończenia',
                render: (r) => (
                  <span
                    className={
                      r.completionRate > 0.8
                        ? 'text-green-400'
                        : r.completionRate > 0.6
                          ? 'text-yellow-400'
                          : 'text-red-400'
                    }
                  >
                    {r.completionRate
                      ? `${(r.completionRate * 100).toFixed(1)}%`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
              {
                key: 'dropoutRate',
                label: 'Wskaźnik odejść',
                render: (r) => (
                  <span className="text-gray-300">
                    {r.dropoutRate
                      ? `${(r.dropoutRate * 100).toFixed(1)}%`
                      : '—'}
                  </span>
                ),
                align: 'right',
              },
              {
                key: 'graduatesCount',
                label: 'Absolwentów',
                render: (r) => (
                  <span className="text-gray-300">
                    {r.graduatesCount?.toLocaleString('pl-PL') ?? '—'}
                  </span>
                ),
                align: 'right',
              },
            ]}
          />
        ) : null}
      </div>
    </div>
  )
}

type AnyRow = Record<string, any>

function RankingTable({
  rows,
  columns,
}: {
  rows: AnyRow[]
  columns: {
    key: string
    label: string
    render: (r: AnyRow) => React.ReactNode
    align?: 'left' | 'right'
  }[]
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-600">
            <th className="text-left py-2 pr-3 text-gray-400 font-medium w-8">
              #
            </th>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-2 pr-4 text-gray-400 font-medium ${col.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-b border-surface-700 hover:bg-surface-700/50"
            >
              <td className="py-3 pr-3 text-gray-600 text-xs">{i + 1}</td>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 pr-4 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function FieldLink({ name, slug }: { name: string; slug: string }) {
  return (
    <Link
      to={`/kierunki/${slug}`}
      className="text-brand-400 hover:text-brand-300 font-medium"
    >
      {name}
    </Link>
  )
}

function UniLink({ name, slug }: { name: string; slug: string }) {
  return (
    <Link
      to={`/uczelnie/${slug}`}
      className="text-gray-300 hover:text-gray-100 text-xs"
    >
      {name}
    </Link>
  )
}
