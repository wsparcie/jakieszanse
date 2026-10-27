import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Building2,
  BookOpen,
  GraduationCap,
  TrendingUp,
  ArrowRight,
  BarChart3,
} from 'lucide-react'
import { statisticsApi } from '../api/statistics'
import { StatCard } from '../components/ui/Card'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()
  const {
    data: overview,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['statistics-overview'],
    queryFn: statisticsApi.getOverview,
  })
  const { data: topSalary } = useQuery({
    queryKey: ['salary-ranking', 5],
    queryFn: () => statisticsApi.getSalaryRanking(5),
  })

  if (isLoading) return <PageLoader />
  if (error) return <ErrorMessage />

  return (
    <div className="space-y-8 animate-in">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-surface-700 p-8 border border-brand-700/30">
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold text-white mb-3">
            {user
              ? `Witaj, ${user.name ?? user.email.split('@')[0]}!`
              : 'Jakie masz szanse?'}
          </h1>
          <p className="text-brand-200 text-lg max-w-2xl mb-6">
            Znajdź idealny kierunek studiów. Porównuj uczelnie, sprawdzaj
            statystyki zatrudnienia i obliczaj swoje szanse dostania się.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/kierunki"
              className="btn-primary flex items-center gap-2"
            >
              Przeglądaj kierunki <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/matura"
              className="btn-secondary flex items-center gap-2"
            >
              Kalkulator maturalny <GraduationCap className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/10 rounded-full -translate-y-16 translate-x-16" />
      </div>

      {/* Stats overview */}
      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Uczelnie"
            value={overview.universities}
            sub="w bazie danych"
            icon={<Building2 className="w-5 h-5" />}
          />
          <StatCard
            label="Kierunki studiów"
            value={overview.fieldsOfStudy}
            sub="różne dziedziny"
            icon={<BookOpen className="w-5 h-5" />}
          />
          <StatCard
            label="Programy studiów"
            value={overview.programs}
            sub="uczelnia + kierunek"
            icon={<GraduationCap className="w-5 h-5" />}
          />
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            to: '/uczelnie',
            icon: Building2,
            title: 'Uczelnie',
            desc: 'Przeglądaj wszystkie polskie uczelnie wyższe, ich kierunki, akademiki i aktualności.',
            color: 'from-blue-900/40 to-blue-800/20 border-blue-700/30',
          },
          {
            to: '/kierunki',
            icon: BookOpen,
            title: 'Kierunki studiów',
            desc: 'Sprawdź progi punktowe, szanse dostania się i statystyki zatrudnienia absolwentów.',
            color:
              'from-surface-500/60 to-surface-600/40 border-surface-500/50',
          },
          {
            to: '/matura',
            icon: GraduationCap,
            title: 'Kalkulator maturalny',
            desc: 'Wpisz swoje wyniki matury i sprawdź, na które kierunki masz szanse.',
            color: 'from-green-900/40 to-green-800/20 border-green-700/30',
          },
          {
            to: '/statystyki',
            icon: BarChart3,
            title: 'Statystyki',
            desc: 'Rankingi zarobków, ryzyka bezrobocia i szans na ukończenie studiów.',
            color: 'from-orange-900/40 to-orange-800/20 border-orange-700/30',
          },
          {
            to: '/statystyki',
            icon: TrendingUp,
            title: 'Rynek pracy',
            desc: 'Danych z ELA – mediana wynagrodzeń, ryzyko bezrobocia, czas szukania pracy.',
            color: 'from-brand-900/40 to-brand-800/20 border-brand-700/30',
          },
        ].map(({ to, icon: Icon, title, desc, color }) => (
          <Link
            key={to + title}
            to={to}
            className={`card bg-gradient-to-br ${color} hover:scale-[1.02] transition-transform duration-200 group`}
          >
            <Icon className="w-8 h-8 text-brand-400 mb-3" />
            <h3 className="font-semibold text-white mb-1">{title}</h3>
            <p className="text-gray-400 text-sm">{desc}</p>
            <div className="mt-4 flex items-center text-brand-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
              Przejdź <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </Link>
        ))}
      </div>

      {/* Top salary programs */}
      {topSalary && topSalary.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">
              Najlepiej zarabiający absolwenci
            </h2>
            <Link
              to="/statystyki"
              className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1"
            >
              Wszystkie rankingi <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {topSalary.slice(0, 5).map((item: any, idx: number) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 bg-surface-700 rounded-lg hover:bg-surface-600 transition-colors"
              >
                <span className="w-7 h-7 flex items-center justify-center text-brand-400 font-bold text-sm bg-brand-900/30 rounded-lg shrink-0">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-200 font-medium text-sm truncate">
                    {item.program?.fieldOfStudy?.name}
                  </p>
                  <p className="text-gray-500 text-xs truncate">
                    {item.program?.university?.shortName ??
                      item.program?.university?.name}{' '}
                    • {item.program?.university?.city}
                  </p>
                </div>
                <span className="text-green-400 font-semibold text-sm shrink-0">
                  {item.medianSalary?.toLocaleString('pl-PL')} PLN
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
