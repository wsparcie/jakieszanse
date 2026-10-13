import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  TrendingUp,
  Users,
  Award,
  Clock,
  Briefcase,
} from 'lucide-react'
import {
  useFieldOfStudy,
  useFieldEmploymentTrends,
} from '../hooks/useFieldsOfStudy'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { LevelBadge, ModeBadge } from '../components/ui/Badge'
import { StatCard } from '../components/ui/Card'
import { SalaryTrendChart } from '../components/charts/SalaryChart'

export default function FieldDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { data: field, isLoading, error } = useFieldOfStudy(slug!)
  const { data: trends } = useFieldEmploymentTrends(slug!)

  if (isLoading) return <PageLoader />
  if (error || !field) return <ErrorMessage message="Nie znaleziono kierunku" />

  const latestStats = field.programs?.[0]?.yearlyStats?.[0]
  const latestEmployment = field.programs?.[0]?.employmentStats?.[0]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link
          to="/kierunki"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-200 text-sm mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Powrót do kierunków
        </Link>
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <h1 className="page-title mb-2">{field.name}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <LevelBadge level={field.level} />
              {field.isced && (
                <span className="text-gray-500 text-sm">
                  ISCED: {field.isced}
                </span>
              )}
            </div>
          </div>
        </div>
        {field.description && (
          <p className="text-gray-400 mt-3 max-w-3xl">{field.description}</p>
        )}
      </div>

      {/* Overview stats */}
      {latestEmployment && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Mediana zarobków"
            value={
              latestEmployment.medianSalary
                ? `${Math.round(latestEmployment.medianSalary).toLocaleString('pl-PL')} zł`
                : '—'
            }
            icon={<TrendingUp className="w-5 h-5 text-green-400" />}
          />
          <StatCard
            label="Ryzyko bezrobocia"
            value={
              latestEmployment.unemploymentRisk
                ? `${(latestEmployment.unemploymentRisk * 100).toFixed(1)}%`
                : '—'
            }
            icon={<Briefcase className="w-5 h-5 text-yellow-400" />}
          />
          <StatCard
            label="Pracuje po roku"
            value={
              latestEmployment.workingInFirstYearPct
                ? `${(latestEmployment.workingInFirstYearPct * 100).toFixed(1)}%`
                : '—'
            }
            icon={<Award className="w-5 h-5 text-brand-400" />}
          />
          <StatCard
            label="Czas szukania pracy"
            value={
              latestEmployment.avgJobSearchTimeMonths
                ? `${latestEmployment.avgJobSearchTimeMonths.toFixed(1)} mies.`
                : '—'
            }
            icon={<Clock className="w-5 h-5 text-accent-500" />}
          />
        </div>
      )}

      {/* Salary trend chart */}
      {trends && trends.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">
            Trend wynagrodzeń
          </h2>
          <SalaryTrendChart stats={trends} />
        </div>
      )}

      {/* Programs at universities */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-brand-400" />
          Uczelnie oferujące ten kierunek ({field.programs?.length ?? 0})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-600">
                <th className="text-left py-2 pr-4 text-gray-400 font-medium">
                  Uczelnia
                </th>
                <th className="text-left py-2 pr-4 text-gray-400 font-medium">
                  Tryb
                </th>
                <th className="text-right py-2 pr-4 text-gray-400 font-medium">
                  Próg
                </th>
                <th className="text-right py-2 pr-4 text-gray-400 font-medium">
                  Przyjęci
                </th>
                <th className="text-right py-2 pr-4 text-gray-400 font-medium">
                  Ukończenie
                </th>
                <th className="text-right py-2 text-gray-400 font-medium">
                  Mediana
                </th>
              </tr>
            </thead>
            <tbody>
              {field.programs?.map((program) => {
                const stats = program.yearlyStats?.[0]
                const emp = program.employmentStats?.[0]
                return (
                  <tr
                    key={program.id}
                    className="border-b border-surface-700 hover:bg-surface-700/50"
                  >
                    <td className="py-3 pr-4">
                      <Link
                        to={`/uczelnie/${program.university?.slug}`}
                        className="text-brand-400 hover:text-brand-300 font-medium"
                      >
                        {program.university?.name}
                      </Link>
                      <div className="text-gray-600 text-xs">
                        {program.university?.city}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <ModeBadge mode={program.mode} />
                    </td>
                    <td className="py-3 pr-4 text-right text-gray-300">
                      {stats?.pointThreshold ?? '—'}
                    </td>
                    <td className="py-3 pr-4 text-right text-gray-300">
                      {stats?.acceptanceRate
                        ? `${(stats.acceptanceRate * 100).toFixed(0)}%`
                        : '—'}
                    </td>
                    <td className="py-3 pr-4 text-right">
                      {stats?.completionRate ? (
                        <span
                          className={
                            stats.completionRate > 0.8
                              ? 'text-green-400'
                              : stats.completionRate > 0.6
                                ? 'text-yellow-400'
                                : 'text-red-400'
                          }
                        >
                          {(stats.completionRate * 100).toFixed(0)}%
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 text-right text-gray-300">
                      {emp?.medianSalary
                        ? `${Math.round(emp.medianSalary).toLocaleString('pl-PL')} zł`
                        : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Completion rates comparison */}
      {field.programs &&
        field.programs.some((p) => p.yearlyStats?.[0]?.completionRate) && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-100 mb-4">
              Wskaźniki ukończenia wg uczelni
            </h2>
            <div className="space-y-3">
              {field.programs
                .filter((p) => p.yearlyStats?.[0]?.completionRate)
                .sort(
                  (a, b) =>
                    (b.yearlyStats![0].completionRate ?? 0) -
                    (a.yearlyStats![0].completionRate ?? 0),
                )
                .map((p) => {
                  const rate = p.yearlyStats![0].completionRate!
                  return (
                    <div key={p.id} className="flex items-center gap-3">
                      <Link
                        to={`/uczelnie/${p.university?.slug}`}
                        className="text-gray-300 hover:text-gray-100 text-sm w-48 shrink-0 truncate"
                      >
                        {p.university?.shortName ?? p.university?.name}
                      </Link>
                      <div className="flex-1 bg-surface-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${rate > 0.8 ? 'bg-green-500' : rate > 0.6 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${(rate * 100).toFixed(0)}%` }}
                        />
                      </div>
                      <span
                        className={`text-sm font-medium w-12 text-right ${rate > 0.8 ? 'text-green-400' : rate > 0.6 ? 'text-yellow-400' : 'text-red-400'}`}
                      >
                        {(rate * 100).toFixed(0)}%
                      </span>
                    </div>
                  )
                })}
            </div>
          </div>
        )}

      {/* Matura subjects */}
      {field.programs?.[0]?.maturaSubjects &&
        field.programs[0].maturaSubjects.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-100 mb-4">
              Wymagane przedmioty maturalne
            </h2>
            <div className="flex flex-wrap gap-2">
              {field.programs[0].maturaSubjects.map((subj) => (
                <span
                  key={subj}
                  className="badge badge-default text-sm px-3 py-1"
                >
                  {subj}
                </span>
              ))}
            </div>
          </div>
        )}
    </div>
  )
}
