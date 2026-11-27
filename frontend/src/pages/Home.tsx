import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BookOpen, Building2 } from 'lucide-react'
import { statisticsApi } from '../api/statistics'
import { Section, StatCard, StripeRule } from '../components/ui/Card'
import { StripeMark } from '../components/brand/Logo'
import { LevelBadge } from '../components/ui/Badge'
import { Empty } from '../components/ui/LoadingSpinner'
import { EventList, NewsList } from '../components/updates/Updates'
import { useAuth } from '../context/AuthContext'
import { useProfile } from '../hooks/useProfile'
import { num, pln, pct } from '../lib/format'
import { useMeta } from '../hooks/useMeta'

export default function Home() {
  useMeta(
    'JakieSzanse – kierunki studiów z danymi ELA i kalkulatorem maturalnym',
    'Wybierz kierunek studiów: zarobki i zatrudnienie absolwentów, ukończenie studiów, uczelnie i kalkulator maturalny.',
  )
  const { user } = useAuth()
  const { data: overview } = useQuery({ queryKey: ['statistics-overview'], queryFn: statisticsApi.getOverview })
  const { data: topSalary } = useQuery({
    queryKey: ['salary-ranking', 5],
    queryFn: () => statisticsApi.getSalaryRanking(5),
  })

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-navy-800 bg-cream-50 p-8 shadow-retro sm:p-12">
        <div className="relative z-10 max-w-2xl">
          <p className="stat-label">Dane ELA o {num(overview?.programs)} programach studiów</p>
          <h1 className="mt-3 text-5xl font-black leading-[1.05] tracking-tight text-tomato-600 sm:text-6xl">
            {user ? `Cześć, ${user.name ?? user.email.split('@')[0]}!` : 'Jakie masz szanse?'}
          </h1>
          <StripeRule className="mt-4 w-40" />
          <p className="mt-5 text-lg text-navy-800">
            Porównaj kierunki i uczelnie, sprawdź, ile zarabiają i jak szybko znajdują pracę ich absolwenci, i
            oblicz swoje szanse na podstawie wyników matury.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/kierunki" className="btn-accent">
              Przeglądaj kierunki <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/matura" className="btn-secondary">
              Kalkulator maturalny
            </Link>
          </div>
        </div>
        <StripeMark className="pointer-events-none absolute -right-16 -top-10 hidden h-[26rem] w-[26rem] text-cream-50 opacity-95 md:block" />
      </section>

      <Mine />

      {/* Statystyki */}
      {overview && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label="Uczelnie" value={num(overview.universities)} tone="green" />
          <StatCard label="Kierunki" value={num(overview.fieldsOfStudy)} tone="orange" />
          <StatCard label="Programy" value={num(overview.programs)} sub="uczelnia × kierunek × tryb" tone="red" />
          <StatCard
            label={`Absolwenci ${overview.latestGraduationYear ?? ''}`}
            value={num(overview.graduatesInLatestYear)}
            tone="purple"
          />
          <StatCard
            label="Średnia mediana"
            value={pln(overview.avgMedianSalary)}
            sub={`absolwenci ${overview.latestGraduationYear ?? ''}`}
            tone="blue"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Aktualności">
          <NewsList query={{ limit: 4 }} />
        </Section>
        <Section title="Wydarzenia">
          <EventList query={{ limit: 4 }} />
        </Section>
      </div>

      {topSalary && topSalary.length > 0 && (
        <Section
          title={`Najlepiej zarabiający absolwenci ${topSalary[0].year ?? ''}`}
          action={
            <Link to="/statystyki" className="link text-sm">
              Wszystkie rankingi
            </Link>
          }
        >
          <ol className="space-y-2">
            {topSalary.map((row, i) => (
              <li key={row.programId}>
                <Link
                  to={`/kierunki/${row.fieldSlug}`}
                  className="flex items-center gap-4 rounded-2xl px-3 py-2 transition-colors hover:bg-cream-200/70"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-800 font-display font-bold text-cream-50">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-navy-800">{row.fieldName}</span>
                    <span className="block truncate text-sm text-steel-600">
                      {row.universityName} · {row.city}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-lg font-bold text-navy-800">{pln(row.medianSalary)}</span>
                    <span className="block text-xs text-steel-600">bezrobocie {pct(row.unemploymentRisk)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Section>
      )}
    </div>
  )
}

/** "Mój kierunek" and "moja uczelnia": what the user follows. */
function Mine() {
  const { isAuthenticated } = useAuth()
  const { data: profile } = useProfile()

  if (!isAuthenticated) {
    return (
      <div className="card-soft flex flex-wrap items-center justify-between gap-4">
        <p className="text-navy-800">
          <span className="font-semibold">Mój kierunek i moja uczelnia:</span> załóż konto, obserwuj kierunki i
          uczelnie, a ich dane będziesz mieć tutaj.
        </p>
        <Link to="/rejestracja" className="btn-primary">
          Załóż konto
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Section title="Mój kierunek">
        {profile?.savedFields.length ? (
          <ul className="space-y-2">
            {profile.savedFields.map(({ field }) => (
              <li key={field.id}>
                <Link to={`/kierunki/${field.slug}`} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-cream-200/70">
                  <BookOpen className="h-5 w-5 text-tomato-600" />
                  <span className="flex-1 font-semibold text-navy-800">{field.name}</span>
                  <LevelBadge level={field.level} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Kliknij „Obserwuj” na stronie kierunku, aby go tu przypiąć.</Empty>
        )}
      </Section>
      <Section title="Moja uczelnia">
        {profile?.savedUniversities.length ? (
          <ul className="space-y-2">
            {profile.savedUniversities.map(({ university }) => (
              <li key={university.id}>
                <Link
                  to={`/uczelnie/${university.slug}`}
                  className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-cream-200/70"
                >
                  <Building2 className="h-5 w-5 text-tomato-600" />
                  <span className="flex-1 font-semibold text-navy-800">{university.name}</span>
                  <span className="text-sm text-steel-600">{university.city}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Kliknij „Obserwuj” na stronie uczelni, aby ją tu przypiąć.</Empty>
        )}
      </Section>
    </div>
  )
}
