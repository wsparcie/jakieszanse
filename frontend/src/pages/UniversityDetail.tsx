import { useParams, Link } from 'react-router-dom'
import {
  ExternalLink,
  MapPin,
  BookOpen,
  Newspaper,
  Calendar,
  Home,
  Users,
  FlaskConical,
} from 'lucide-react'
import { useUniversity } from '../hooks/useUniversities'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { UniTypeBadge, LevelBadge, ModeBadge } from '../components/ui/Badge'
import { SalaryBarChart } from '../components/charts/SalaryChart'

export default function UniversityDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { data: uni, isLoading, error } = useUniversity(slug!)

  if (isLoading) return <PageLoader />
  if (error || !uni) return <ErrorMessage message="Nie znaleziono uczelni." />

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="card bg-gradient-to-r from-brand-950 to-surface-800 border-brand-800/40">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <UniTypeBadge type={uni.type} />
              {uni.foundedYear && (
                <span className="text-gray-500 text-xs">
                  Założona: {uni.foundedYear}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold text-white">{uni.name}</h1>
            <div className="flex items-center gap-1 text-gray-400 mt-1">
              <MapPin className="w-4 h-4" />
              <span>
                {uni.city}
                {uni.voivodeship ? `, ${uni.voivodeship}` : ''}
              </span>
            </div>
          </div>
          {uni.website && (
            <a
              href={uni.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              Strona uczelni <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
        {uni.description && (
          <p className="text-gray-400 mt-4 max-w-3xl">{uni.description}</p>
        )}

        {/* Stat pills */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="bg-surface-700/50 px-4 py-2 rounded-lg">
            <p className="stat-label">Kierunki</p>
            <p className="text-white font-semibold">
              {uni.programs?.length ?? 0}
            </p>
          </div>
          <div className="bg-surface-700/50 px-4 py-2 rounded-lg">
            <p className="stat-label">Prace naukowe</p>
            <p className="text-white font-semibold">
              {uni.researchCount.toLocaleString('pl-PL')}
            </p>
          </div>
          <div className="bg-surface-700/50 px-4 py-2 rounded-lg">
            <p className="stat-label">Patenty</p>
            <p className="text-white font-semibold">
              {uni.patentCount.toLocaleString('pl-PL')}
            </p>
          </div>
        </div>
      </div>

      {/* Programs */}
      {uni.programs?.length > 0 && (
        <div className="card">
          <h2 className="section-title flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-400" />
            Kierunki studiów ({uni.programs.length})
          </h2>
          <div className="space-y-3">
            {uni.programs.map((program) => {
              const latestStats = program.yearlyStats?.[0]
              const latestEmployment = program.employmentStats?.[0]
              return (
                <Link
                  key={program.id}
                  to={`/kierunki/${program.fieldOfStudy.slug}`}
                  className="flex flex-wrap items-center gap-4 p-4 bg-surface-700 rounded-lg hover:bg-surface-600 transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-medium text-gray-100 group-hover:text-white">
                        {program.fieldOfStudy.name}
                      </h3>
                      <LevelBadge level={program.fieldOfStudy.level} />
                      <ModeBadge mode={program.mode} />
                    </div>
                    {program.specializations?.length > 0 && (
                      <p className="text-gray-500 text-xs">
                        Specjalizacje:{' '}
                        {program.specializations.slice(0, 3).join(', ')}
                        {program.specializations.length > 3 &&
                          ` +${program.specializations.length - 3}`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-6 shrink-0 text-right">
                    {latestStats?.pointThreshold != null && (
                      <div>
                        <p className="stat-label">Próg punktowy</p>
                        <p className="text-white font-semibold">
                          {latestStats.pointThreshold}%
                        </p>
                      </div>
                    )}
                    {latestEmployment?.medianSalary != null && (
                      <div>
                        <p className="stat-label">Mediana zarobków</p>
                        <p className="text-green-400 font-semibold">
                          {latestEmployment.medianSalary.toLocaleString(
                            'pl-PL',
                          )}{' '}
                          PLN
                        </p>
                      </div>
                    )}
                    {program.ects && (
                      <div>
                        <p className="stat-label">ECTS</p>
                        <p className="text-white font-semibold">
                          {program.ects}
                        </p>
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Dormitories */}
      {uni.dormitories?.length > 0 && (
        <div className="card">
          <h2 className="section-title flex items-center gap-2">
            <Home className="w-5 h-5 text-brand-400" />
            Akademiki ({uni.dormitories.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {uni.dormitories.map((dorm) => (
              <div key={dorm.id} className="p-4 bg-surface-700 rounded-lg">
                <h3 className="font-medium text-gray-200">{dorm.name}</h3>
                {dorm.address && (
                  <p className="text-gray-500 text-sm mt-1">{dorm.address}</p>
                )}
                <div className="flex gap-4 mt-2">
                  {dorm.monthlyPrice && (
                    <span className="text-brand-300 text-sm font-medium">
                      {dorm.monthlyPrice} PLN/mies.
                    </span>
                  )}
                  {dorm.capacity && (
                    <span className="text-gray-500 text-sm">
                      {dorm.capacity} miejsc
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* News */}
      {uni.news?.length > 0 && (
        <div className="card">
          <h2 className="section-title flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-brand-400" />
            Aktualności
          </h2>
          <div className="space-y-3">
            {uni.news.map((item) => (
              <div key={item.id} className="p-3 bg-surface-700 rounded-lg">
                <h3 className="text-gray-200 font-medium text-sm">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-xs mt-1 line-clamp-2">
                  {item.content}
                </p>
                <p className="text-gray-600 text-xs mt-1">
                  {new Date(item.publishedAt).toLocaleDateString('pl-PL')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events */}
      {uni.events?.length > 0 && (
        <div className="card">
          <h2 className="section-title flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-400" />
            Nadchodzące wydarzenia
          </h2>
          <div className="space-y-3">
            {uni.events.map((ev) => (
              <div
                key={ev.id}
                className="p-3 bg-surface-700 rounded-lg flex gap-3"
              >
                <div className="bg-brand-900/40 rounded-lg p-2 text-center min-w-12 shrink-0">
                  <p className="text-brand-300 font-bold text-lg leading-none">
                    {new Date(ev.startDate).getDate()}
                  </p>
                  <p className="text-brand-400 text-xs">
                    {new Date(ev.startDate).toLocaleString('pl-PL', {
                      month: 'short',
                    })}
                  </p>
                </div>
                <div>
                  <h3 className="text-gray-200 font-medium text-sm">
                    {ev.title}
                  </h3>
                  {ev.location && (
                    <p className="text-gray-500 text-xs mt-0.5">
                      {ev.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
