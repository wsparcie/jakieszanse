import { useParams, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { useFieldOfStudy, useFieldTrends } from '../hooks/useFieldsOfStudy'
import { useMeta } from '../hooks/useMeta'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { DataSource, Delta, PageHeader, Section, StatCard } from '../components/ui/Card'
import { LevelBadge, Badge } from '../components/ui/Badge'
import { SaveButton } from '../components/ui/Actions'
import { ProgramTable } from '../components/program/ProgramTable'
import { TrendChart } from '../components/charts/TrendChart'
import { SERIES } from '../components/charts/theme'
import { EventList, NewsList } from '../components/updates/Updates'
import { aiApi } from '../api/ai'
import { useAuth } from '../context/AuthContext'
import type { FieldTrendYear } from '../types'
import { change, months, num, pct, plural, pln, plnShort, pointsChange } from '../lib/format'

export default function FieldDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { data: field, isLoading, error } = useFieldOfStudy(slug!)
  const { data: trends } = useFieldTrends(slug!)

  useMeta(
    field ? `${field.name} – zarobki i zatrudnienie absolwentów | JakieSzanse` : 'JakieSzanse – przewodnik po studiach',
    field
      ? `Kierunek ${field.name}: zarobki, ryzyko bezrobocia i ukończenie studiów według ELA, uczelnie, które go prowadzą.`
      : undefined,
  )

  if (isLoading) return <PageLoader />
  if (error || !field) return <ErrorMessage message="Nie znaleziono kierunku." />

  const universities = new Set(field.programs.map((p) => p.universityId)).size
  const years = trends?.years ?? []

  return (
    <div className="space-y-8">
      <Link to="/kierunki" className="inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:text-tomato-600">
        <ArrowLeft className="h-4 w-4" /> Wszystkie kierunki
      </Link>

      <PageHeader
        kicker={
          <>
            <LevelBadge level={field.level} />
            {field.isced && <Badge>ISCED {field.isced}</Badge>}
            {field.domain && <span className="text-sm text-steel-600">{field.domain}</span>}
          </>
        }
        title={field.name}
        lead={`${num(field.programs.length)} ${plural(field.programs.length, 'program', 'programy', 'programów')} na ${num(universities)} ${plural(universities, 'uczelni', 'uczelniach', 'uczelniach')}.`}
        actions={<SaveButton kind="field" id={field.id} />}
      />

      {field.description && <p className="max-w-3xl text-navy-800">{field.description}</p>}

      <AfterStudies years={years} />

      <Section title="Gdzie studiować">
        <ProgramTable programs={field.programs} by="university" />
      </Section>

      <Guide slug={field.slug} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Aktualności">
          <NewsList query={{ fieldSlug: field.slug, limit: 5 }} />
        </Section>
        <Section title="Wydarzenia">
          <EventList query={{ fieldSlug: field.slug, limit: 5 }} />
        </Section>
      </div>
    </div>
  )
}

/** README "po": the field's graduates across all programmes, weighted by programme size. */
function AfterStudies({ years }: { years: FieldTrendYear[] }) {
  const latest = years[years.length - 1]
  if (!latest) return null
  const previous = years[years.length - 2]
  const path = [...years].reverse().find((y) => y.salaryByYear.filter((v) => v !== null).length >= 5)
  const ratio = (a: number | null | undefined, b: number | null | undefined) => (a != null && b ? a / b - 1 : null)
  const diff = (a: number | null | undefined, b: number | null | undefined) => (a != null && b != null ? a - b : null)

  const firstYearChange = ratio(latest.medianSalaryFirstYear, previous?.medianSalaryFirstYear)
  const riskChange = diff(latest.unemploymentRisk, previous?.unemploymentRisk)
  const searchChange = diff(latest.avgJobSearchTimeMonths, previous?.avgJobSearchTimeMonths)

  return (
    <section className="space-y-6">
      <div>
        <h2 className="section-title">Po studiach</h2>
        <p className="mt-1 text-sm text-steel-600">
          {num(latest.graduates)} absolwentów z {latest.year} roku ({num(latest.programs)} programów), dane ELA. Zmiany
          wobec rocznika {previous?.year ?? '—'}.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Mediana wynagrodzeń" value={pln(latest.medianSalary)} tone="red" />
        <StatCard
          label="Mediana w 1. roku"
          value={pln(latest.medianSalaryFirstYear)}
          sub={<Delta value={change(firstYearChange)} good={(firstYearChange ?? 0) >= 0} />}
          tone="orange"
        />
        <StatCard
          label="Ryzyko bezrobocia"
          value={pct(latest.unemploymentRisk)}
          sub={<Delta value={pointsChange(riskChange)} good={(riskChange ?? 0) <= 0} />}
          tone="blue"
        />
        <StatCard
          label="Szukanie 1. pracy"
          value={months(latest.avgJobSearchTimeMonths)}
          sub={
            searchChange != null && (
              <Delta
                value={`${searchChange > 0 ? '+' : '−'}${num(Math.abs(searchChange), 1)} mies.`}
                good={searchChange <= 0}
              />
            )
          }
          tone="green"
        />
        <StatCard label="Pracowało w 1. roku" value={pct(latest.workingInFirstYearPct)} tone="purple" />
        <StatCard label="Pracowało przed dyplomem" value={pct(latest.hadWorkExperiencePct)} tone="purple" />
        <StatCard label="Studiowało dalej" value={pct(latest.hadStudyExperiencePct)} tone="purple" />
        <StatCard label="Względny wskaźnik zarobków" value={num(latest.relativeWageIndex, 2)} sub="1 = średnia w powiecie" tone="purple" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-soft">
          <p className="stat-label mb-3">Mediana w 1. roku po dyplomie, kolejne roczniki</p>
          <TrendChart
            data={years.map((y) => ({ label: y.year, value: y.medianSalaryFirstYear }))}
            format={pln}
                  axisFormat={plnShort}
            valueLabel="mediana"
          />
        </div>
        <div className="card-soft">
          <p className="stat-label mb-3">Ryzyko bezrobocia, kolejne roczniki</p>
          <TrendChart
            data={years.map((y) => ({ label: y.year, value: y.unemploymentRisk }))}
            format={(v) => pct(v)}
            valueLabel="ryzyko"
            color={SERIES[1]}
          />
        </div>
        {path && (
          <div className="card-soft">
            <p className="stat-label mb-3">Mediana w kolejnych latach po dyplomie (rocznik {path.year})</p>
            <TrendChart
              kind="bar"
              data={path.salaryByYear.map((value, i) => ({ label: `${i + 1}. rok`, value }))}
              format={pln}
                  axisFormat={plnShort}
              valueLabel="mediana"
              color={SERIES[2]}
            />
          </div>
        )}
      </div>
      <DataSource years={years.map((y) => y.year)} />
    </section>
  )
}

/** README "inteligentny poradnik": the AI reads this field's ELA data and the user's matura. */
function Guide({ slug }: { slug: string }) {
  const { isAuthenticated } = useAuth()
  const guide = useMutation({ mutationFn: () => aiApi.guide(slug) })

  return (
    <Section
      title={
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-tomato-600" /> Inteligentny poradnik
        </span>
      }
    >
      {!isAuthenticated ? (
        <p className="text-navy-800">
          <Link to="/login" className="link">
            Zaloguj się
          </Link>
          , a doradca AI przygotuje poradnik o tym kierunku na podstawie danych ELA i Twoich wyników matury.
        </p>
      ) : guide.data ? (
        <p className="whitespace-pre-line leading-relaxed text-navy-800">{guide.data}</p>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-navy-800">Czego się tu uczy, jakie są perspektywy i czy warto: krótko, na podstawie danych.</p>
          <button type="button" className="btn-accent" onClick={() => guide.mutate()} disabled={guide.isPending}>
            {guide.isPending ? 'Piszę poradnik…' : 'Przygotuj poradnik'}
          </button>
        </div>
      )}
      {guide.isError && <p className="mt-3 text-sm text-tomato-700">Nie udało się przygotować poradnika. Spróbuj za chwilę.</p>}
    </Section>
  )
}
