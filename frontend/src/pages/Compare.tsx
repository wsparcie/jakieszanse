import { Link } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Sparkles, X } from 'lucide-react'
import { statisticsApi } from '../api/statistics'
import client from '../api/client'
import { DataSource, PageHeader, Section } from '../components/ui/Card'
import { SampleBadge } from '../components/ui/Badge'
import { Empty, PageLoader } from '../components/ui/LoadingSpinner'
import { MultiTrendChart } from '../components/charts/TrendChart'
import { SERIES } from '../components/charts/theme'
import { COMPARE_LIMIT, useCompare } from '../context/CompareContext'
import { useAuth } from '../context/AuthContext'
import type { EmploymentStats, ProgramYearlyStats, UniversityProgram } from '../types'
import { LEVEL_LABELS, MODE_LABELS, months, num, pct, pln, plnShort } from '../lib/format'

interface Row {
  label: string
  value: (p: UniversityProgram, e?: EmploymentStats, c?: ProgramYearlyStats) => React.ReactNode
  sample?: boolean
}

const ROWS: Row[] = [
  { label: 'Rocznik absolwentów', value: (_, e) => e?.year ?? '—' },
  { label: 'Absolwenci', value: (_, e) => num(e?.graduatesCount) },
  { label: 'Mediana wynagrodzeń', value: (_, e) => <strong>{pln(e?.medianSalary)}</strong> },
  { label: 'Mediana w 1. roku', value: (_, e) => pln(e?.medianSalaryFirstYear) },
  { label: 'Względny wskaźnik zarobków', value: (_, e) => num(e?.relativeWageIndex, 2) },
  { label: 'Ryzyko bezrobocia', value: (_, e) => pct(e?.unemploymentRisk) },
  { label: 'Względny wskaźnik bezrobocia', value: (_, e) => num(e?.relativeUnemploymentIndex, 2) },
  { label: 'Szukanie 1. pracy', value: (_, e) => months(e?.avgJobSearchTimeMonths) },
  { label: 'Pracowało w 1. roku', value: (_, e) => pct(e?.workingInFirstYearPct) },
  { label: 'Pracowało przed dyplomem', value: (_, e) => pct(e?.hadWorkExperiencePct) },
  { label: 'Ukończenie (do 2 lat po terminie)', value: (_, __, c) => pct(c?.completionRate, 0) },
  { label: 'Rezygnacje', value: (_, __, c) => pct(c?.dropoutRate, 0) },
  { label: 'Semestry', value: (p) => p.durationSemesters ?? '—' },
  {
    label: 'Próg punktowy',
    sample: true,
    value: (p) => {
      const y = p.yearlyStats?.find((s) => s.pointThreshold != null)
      return y ? `${num(y.pointThreshold, 1)} (${y.year})` : '—'
    },
  },
  {
    label: 'Chętnych na miejsce',
    sample: true,
    value: (p) => {
      const y = p.yearlyStats?.find((s) => s.applicantsCount && s.acceptanceLimit)
      return y ? num(y.applicantsCount! / y.acceptanceLimit!, 1) : '—'
    },
  },
]

export default function Compare() {
  const { ids, toggle, clear } = useCompare()
  const { data, isLoading } = useQuery({
    queryKey: ['compare', ids],
    queryFn: () => statisticsApi.comparePrograms(ids),
    enabled: ids.length > 0,
  })

  // Keep the user's order (and colours) rather than the API's
  const programs = ids.map((id) => data?.find((p) => p.id === id)).filter(Boolean) as UniversityProgram[]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Porównanie"
        lead={`Te same kierunki na różnych uczelniach albo zupełnie różne programy, do ${COMPARE_LIMIT} obok siebie.`}
        actions={
          ids.length > 0 && (
            <button type="button" onClick={clear} className="btn-secondary">
              Wyczyść
            </button>
          )
        }
      />

      {ids.length === 0 ? (
        <Empty>
          Nic jeszcze nie wybrano. Kliknij „Porównaj” w{' '}
          <Link to="/statystyki" className="link">
            tabeli statystycznej
          </Link>{' '}
          albo na liście uczelni danego{' '}
          <Link to="/kierunki" className="link">
            kierunku
          </Link>
          .
        </Empty>
      ) : isLoading ? (
        <PageLoader />
      ) : (
        <>
          <Section title="Tabela porównawcza">
            <div className="relative overflow-x-auto">
              <table className="table-retro">
                <thead>
                  <tr>
                    <th className="w-56">Program</th>
                    {programs.map((p, i) => (
                      <th key={p.id} className="min-w-52">
                        <div className="flex items-start gap-2 normal-case tracking-normal">
                          <span className="mt-1 inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: SERIES[i] }} />
                          <span className="flex-1">
                            <Link to={`/kierunki/${p.fieldOfStudy?.slug}`} className="block text-sm font-bold text-navy-800 hover:text-tomato-600">
                              {p.fieldOfStudy?.name}
                            </Link>
                            <Link to={`/uczelnie/${p.university?.slug}`} className="block text-xs font-normal text-steel-600 hover:text-tomato-600">
                              {p.university?.name}
                            </Link>
                            <span className="block text-xs font-normal text-steel-600">
                              {LEVEL_LABELS[p.fieldOfStudy?.level ?? '']} · {MODE_LABELS[p.mode]}
                            </span>
                          </span>
                          <button type="button" onClick={() => toggle(p.id)} className="rounded-full p-1 text-steel-600 hover:bg-cream-200" title="Usuń z porównania">
                            <X className="h-4 w-4" />
                            <span className="sr-only">Usuń z porównania</span>
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr key={row.label}>
                      <td className="text-steel-600">
                        <span className="inline-flex flex-wrap items-center gap-2">
                          {row.label}
                          {row.sample && <SampleBadge />}
                        </span>
                      </td>
                      {programs.map((p) => {
                        const e = p.employmentStats?.[0]
                        const c = p.yearlyStats?.find((y) => y.completionRate != null)
                        return (
                          <td key={p.id} className="text-navy-800">
                            {row.value(p, e, c)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {programs.length > 0 && <Trends programs={programs} />}
          <AiComparison programs={programs} />
        </>
      )}
    </div>
  )
}

function Trends({ programs }: { programs: UniversityProgram[] }) {
  const years = [...new Set(programs.flatMap((p) => p.employmentStats?.map((e) => e.year) ?? []))].sort()
  const series = (pick: (e: EmploymentStats) => number | null | undefined) =>
    programs.map((p) => ({
      // Field, level, university and mode: two programmes of one university must not share a name
      name: `${p.fieldOfStudy?.name} (${LEVEL_LABELS[p.fieldOfStudy?.level ?? '']}), ${p.university?.shortName ?? p.university?.name}, ${MODE_LABELS[p.mode]?.toLowerCase()}`,
      values: new Map((p.employmentStats ?? []).map((e) => [e.year, pick(e) ?? null])),
    }))

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Section title="Mediana w 1. roku po dyplomie">
        <MultiTrendChart years={years} series={series((e) => e.medianSalaryFirstYear)} format={pln}
                  axisFormat={plnShort} />
        <DataSource years={years} />
      </Section>
      <Section title="Ryzyko bezrobocia">
        <MultiTrendChart years={years} series={series((e) => e.unemploymentRisk)} format={(v) => pct(v)} />
        <DataSource years={years} />
      </Section>
    </div>
  )
}

/** The AI compares the fields behind the picked programmes (two or more different ones). */
function AiComparison({ programs }: { programs: UniversityProgram[] }) {
  const { isAuthenticated } = useAuth()
  const slugs = [...new Set(programs.map((p) => p.fieldOfStudy?.slug).filter(Boolean))] as string[]
  const compare = useMutation({
    mutationFn: () =>
      client
        .post<{ text: string; disclaimer: string }>('/ai/compare', { fieldSlugs: slugs }, { timeout: 60_000 })
        .then((r) => [r.data.text, r.data.disclaimer].filter(Boolean).join('\n\n')),
  })
  if (slugs.length < 2) return null

  return (
    <Section
      title={
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-tomato-600" /> Porównanie kierunków przez AI
        </span>
      }
    >
      {!isAuthenticated ? (
        <p className="text-navy-800">
          <Link to="/login" className="link">
            Zaloguj się
          </Link>
          , aby doradca AI porównał te kierunki.
        </p>
      ) : compare.data ? (
        <p className="whitespace-pre-line leading-relaxed text-navy-800">{compare.data}</p>
      ) : (
        <button type="button" className="btn-accent" onClick={() => compare.mutate()} disabled={compare.isPending}>
          {compare.isPending ? 'Porównuję…' : 'Porównaj kierunki'}
        </button>
      )}
      {compare.isError && <p className="mt-3 text-sm text-tomato-700">Nie udało się. Spróbuj za chwilę.</p>}
    </Section>
  )
}
