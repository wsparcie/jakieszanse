import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { ProgramQuery, statisticsApi } from '../api/statistics'
import { PageHeader, Section } from '../components/ui/Card'
import { CompareToggle } from '../components/ui/Actions'
import { UniTypeBadge } from '../components/ui/Badge'
import { Empty, LoadingSpinner, PageLoader } from '../components/ui/LoadingSpinner'
import { Pager } from '../components/ui/Pager'
import { useCities, useVoivodeships } from '../hooks/useUniversities'
import type { ProgramRow } from '../types'
import { LEVEL_LABELS, MODE_LABELS, months, num, pct, pln } from '../lib/format'
import { useMeta } from '../hooks/useMeta'

const TABS = [
  { key: 'table', label: 'Tabela statystyczna' },
  { key: 'rankings', label: 'Rankingi' },
  { key: 'universities', label: 'Uczelnie' },
] as const

type TabKey = (typeof TABS)[number]['key']

export default function Statistics() {
  useMeta(
    'Statystyki kierunków i uczelni | JakieSzanse',
    'Tabela i rankingi kierunków studiów: zarobki, bezrobocie, ukończenie studiów według ELA.',
  )
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find((t) => t.key === params.get('widok'))?.key ?? 'table') as TabKey

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statystyki"
        lead="Wszystkie programy studiów z danymi ELA: zarobki i zatrudnienie absolwentów, ukończenie studiów. Dodaj programy do porównania, aby zestawić je obok siebie."
      />
      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setParams(t.key === 'table' ? {} : { widok: t.key })}
            className={tab === t.key ? 'tab tab-active' : 'tab'}
          >
            {t.label}
          </button>
        ))}
      </div>
      <CoverageNote />
      {tab === 'table' && <ProgramsTable />}
      {tab === 'rankings' && <Rankings />}
      {tab === 'universities' && <UniversitiesTable />}
    </div>
  )
}

/** Coverage honesty: how many years, programmes and universities actually have outcomes. */
function CoverageNote() {
  const { data } = useQuery({ queryKey: ['coverage'], queryFn: statisticsApi.getCoverage })
  if (!data) return null
  const pctPrograms = data.programs.active
    ? Math.round((data.programs.withOutcomes / data.programs.active) * 100)
    : null
  const pctUnis = data.universities.active
    ? Math.round((data.universities.withOutcomes / data.universities.active) * 100)
    : null
  const years = data.graduationYears.map((y) => y.year)
  const range = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : '—'
  return (
    <div className="card-soft text-sm text-navy-800">
      <p>
        <strong>Pokrycie danych:</strong> {data.source}, roczniki {range}
        {data.asOf ? ` (najnowszy ${data.asOf})` : ''}. Wyniki absolwentów ma {data.programs.withOutcomes} z{' '}
        {data.programs.active} aktywnych programów ({pctPrograms ?? '—'}%) oraz {data.universities.withOutcomes} z{' '}
        {data.universities.active} uczelni ({pctUnis ?? '—'}%). Gdzie danych brakuje, pokazujemy „brak danych” — to nie
        jest zero.
      </p>
    </div>
  )
}

const COLUMNS: { key: string; label: string; render: (r: ProgramRow) => React.ReactNode; sortable?: boolean }[] = [
  { key: 'graduatesCount', label: 'Absolwenci', render: (r) => num(r.graduatesCount), sortable: true },
  { key: 'medianSalary', label: 'Mediana', render: (r) => <span className="font-semibold">{pln(r.medianSalary)}</span>, sortable: true },
  { key: 'medianSalaryFirstYear', label: '1. rok', render: (r) => pln(r.medianSalaryFirstYear), sortable: true },
  { key: 'relativeWageIndex', label: 'WWZ', render: (r) => num(r.relativeWageIndex, 2), sortable: true },
  { key: 'unemploymentRisk', label: 'Bezrobocie', render: (r) => pct(r.unemploymentRisk), sortable: true },
  { key: 'avgJobSearchTimeMonths', label: 'Szukanie pracy', render: (r) => months(r.avgJobSearchTimeMonths), sortable: true },
  { key: 'completionRate', label: 'Ukończenie', render: (r) => pct(r.completionRate, 0), sortable: true },
  { key: 'dropoutRate', label: 'Rezygnacje', render: (r) => pct(r.dropoutRate, 0), sortable: true },
]

// Common matura subjects used in programme requirements (sample data). Matched loosely.
const MATURA_SUBJECTS = [
  'matematyka',
  'fizyka',
  'informatyka',
  'biologia',
  'chemia',
  'język polski',
  'język angielski',
  'historia',
  'wiedza o społeczeństwie',
]

function ProgramsTable() {
  const [query, setQuery] = useState<ProgramQuery>({ sort: 'medianSalary', order: 'desc', minGraduates: 10, page: 1, limit: 25 })
  const [search, setSearch] = useState('')
  const { data: voivodeships } = useVoivodeships()
  const { data: cities } = useCities()
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['programs-table', query],
    queryFn: () => statisticsApi.getPrograms(query),
    placeholderData: (prev) => prev,
  })

  const set = (patch: Partial<ProgramQuery>) => setQuery({ ...query, page: 1, ...patch })
  const sortBy = (key: string) =>
    set({ sort: key, order: query.sort === key && query.order === 'desc' ? 'asc' : key === 'unemploymentRisk' || key === 'dropoutRate' || key === 'avgJobSearchTimeMonths' ? 'asc' : 'desc' })

  return (
    <Section title="Tabela statystyczna" action={isFetching ? <LoadingSpinner className="h-6" /> : undefined}>
      <form
        className="mb-4 flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          set({ search: search.trim() || undefined })
        }}
      >
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-500" />
          <input
            type="search"
            aria-label="Szukaj kierunku lub uczelni"
            placeholder="Kierunek lub uczelnia, Enter…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onBlur={() => set({ search: search.trim() || undefined })}
            className="input pl-11"
          />
        </div>
        <select aria-label="Poziom" value={query.level ?? ''} onChange={(e) => set({ level: e.target.value || undefined })} className="select w-auto">
          <option value="">Każdy poziom</option>
          <option value="BACHELOR">I stopień</option>
          <option value="MASTER">II stopień</option>
          <option value="UNIFIED">Jednolite</option>
        </select>
        <select aria-label="Tryb" value={query.mode ?? ''} onChange={(e) => set({ mode: e.target.value || undefined })} className="select w-auto">
          <option value="">Oba tryby</option>
          <option value="STATIONARY">Stacjonarne</option>
          <option value="EXTRAMURAL">Niestacjonarne</option>
        </select>
        <select
          aria-label="Województwo"
          value={query.voivodeship ?? ''}
          onChange={(e) => set({ voivodeship: e.target.value || undefined })}
          className="select w-auto"
        >
          <option value="">Cała Polska</option>
          {voivodeships?.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
        <select
          aria-label="Miasto"
          value={query.city ?? ''}
          onChange={(e) => set({ city: e.target.value || undefined })}
          className="select w-auto"
        >
          <option value="">Każde miasto</option>
          {cities?.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Przedmiot maturalny"
          value={query.subject ?? ''}
          onChange={(e) => set({ subject: e.target.value || undefined })}
          className="select w-auto"
        >
          <option value="">Każdy przedmiot</option>
          {MATURA_SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="number"
          aria-label="Próg punktowy (maks.)"
          title="Próg punktowy to dane przykładowe — ELA go nie publikuje"
          placeholder="Próg ≤ pkt"
          min={0}
          max={100}
          value={query.maxThreshold ?? ''}
          onChange={(e) => set({ maxThreshold: e.target.value === '' ? undefined : Number(e.target.value) })}
          className="input w-32"
        />
        <select
          aria-label="Najmniej absolwentów"
          value={query.minGraduates ?? 0}
          onChange={(e) => set({ minGraduates: Number(e.target.value) })}
          className="select w-auto"
        >
          <option value={0}>Wszyscy absolwenci</option>
          <option value={10}>Co najmniej 10 absolwentów</option>
          <option value={30}>Co najmniej 30 absolwentów</option>
          <option value={100}>Co najmniej 100 absolwentów</option>
        </select>
      </form>

      {isLoading ? (
        <PageLoader />
      ) : !data?.data.length ? (
        <Empty>Brak programów dla tych filtrów.</Empty>
      ) : (
        <>
          <p className="mb-2 text-sm text-steel-600">{num(data.total)} programów</p>
          <div className="relative overflow-x-auto">
            <table className="table-retro">
              <thead>
                <tr>
                  <SortHeader label="Kierunek" active={query.sort === 'fieldName'} order={query.order} onClick={() => sortBy('fieldName')} left />
                  <SortHeader label="Uczelnia" active={query.sort === 'universityName'} order={query.order} onClick={() => sortBy('universityName')} left />
                  {COLUMNS.map((c) => (
                    <SortHeader key={c.key} label={c.label} active={query.sort === c.key} order={query.order} onClick={() => sortBy(c.key)} />
                  ))}
                  <th className="sr-only">Porównaj</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((r) => (
                  <tr key={r.programId}>
                    <td className="min-w-48">
                      <Link to={`/kierunki/${r.fieldSlug}`} className="font-semibold text-navy-800 hover:text-tomato-600">
                        {r.fieldName}
                      </Link>
                      <div className="text-xs text-steel-600">
                        {LEVEL_LABELS[r.level]} · {MODE_LABELS[r.mode]}
                      </div>
                    </td>
                    <td className="min-w-48">
                      <Link to={`/uczelnie/${r.universitySlug}`} className="text-navy-800 hover:text-tomato-600">
                        {r.universityName}
                      </Link>
                      <div className="text-xs text-steel-600">{r.city}</div>
                    </td>
                    {COLUMNS.map((c) => (
                      <td key={c.key} className="whitespace-nowrap text-right">
                        {c.render(r)}
                      </td>
                    ))}
                    <td>
                      <CompareToggle programId={r.programId} small />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-steel-600">
            Absolwenci, zarobki i bezrobocie: najnowszy rocznik programu w ELA. WWZ: zarobki absolwentów wobec średnich w
            ich powiatach (1 = tyle samo). Ukończenie i rezygnacje: ostatni rocznik studentów, który zdążył skończyć.
          </p>
          <div className="mt-4">
            <Pager page={data.page} totalPages={data.totalPages} onPage={(page) => setQuery({ ...query, page })} />
          </div>
        </>
      )}
    </Section>
  )
}

function SortHeader({
  label,
  active,
  order,
  onClick,
  left,
}: {
  label: string
  active: boolean
  order?: 'asc' | 'desc'
  onClick: () => void
  left?: boolean
}) {
  return (
    <th className={left ? undefined : 'text-right'} aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={onClick} className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-navy-800">
        {label}
        {active && (order === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
      </button>
    </th>
  )
}

function Rankings() {
  const salary = useQuery({ queryKey: ['ranking-salary'], queryFn: () => statisticsApi.getSalaryRanking(10) })
  const employment = useQuery({ queryKey: ['ranking-employment'], queryFn: () => statisticsApi.getEmploymentRanking(10) })
  const completion = useQuery({ queryKey: ['ranking-completion'], queryFn: () => statisticsApi.getCompletionRanking(10) })
  const year = salary.data?.[0]?.year

  return (
    <div className="space-y-4">
      <p className="text-sm text-steel-600">
        Rocznik absolwentów {year ?? '—'}, programy z co najmniej 30 absolwentami.
      </p>
      <div className="grid gap-6 xl:grid-cols-3">
        <RankingList title="Najwyższe zarobki" rows={salary.data} value={(r) => pln(r.medianSalary)} />
        <RankingList title="Najniższe bezrobocie" rows={employment.data} value={(r) => pct(r.unemploymentRisk)} />
        <RankingList title="Najczęściej kończą studia" rows={completion.data} value={(r) => pct(r.completionRate, 0)} />
      </div>
    </div>
  )
}

function RankingList({ title, rows, value }: { title: string; rows?: ProgramRow[]; value: (r: ProgramRow) => string }) {
  return (
    <Section title={title}>
      {!rows ? (
        <LoadingSpinner className="py-6" />
      ) : (
        <ol className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.programId} className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-800 font-display text-sm font-bold text-cream-50">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <Link to={`/kierunki/${r.fieldSlug}`} className="block truncate font-semibold text-navy-800 hover:text-tomato-600">
                  {r.fieldName}
                </Link>
                <span className="block truncate text-xs text-steel-600">
                  {r.universityName} · {MODE_LABELS[r.mode]}
                </span>
              </span>
              <span className="whitespace-nowrap font-display font-bold text-navy-800">{value(r)}</span>
            </li>
          ))}
        </ol>
      )}
    </Section>
  )
}

function UniversitiesTable() {
  const { data, isLoading } = useQuery({ queryKey: ['universities-table'], queryFn: () => statisticsApi.getUniversities(100) })
  return (
    <Section title="Uczelnie">
      {isLoading ? (
        <PageLoader />
      ) : !data?.length ? (
        <Empty>Brak danych.</Empty>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="table-retro">
            <thead>
              <tr>
                <th>Uczelnia</th>
                <th>Typ</th>
                <th className="text-right">Programy</th>
                <th className="text-right">Absolwenci</th>
                <th className="text-right">Mediana</th>
                <th className="text-right">Bezrobocie</th>
              </tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.id}>
                  <td>
                    <Link to={`/uczelnie/${u.slug}`} className="font-semibold text-navy-800 hover:text-tomato-600">
                      {u.name}
                    </Link>
                    <div className="text-xs text-steel-600">{u.city}</div>
                  </td>
                  <td>
                    <UniTypeBadge type={u.type} />
                  </td>
                  <td className="text-right">{num(u.programs)}</td>
                  <td className="text-right">{num(u.graduates)}</td>
                  <td className="whitespace-nowrap text-right font-semibold">{pln(u.medianSalary)}</td>
                  <td className="text-right">{pct(u.unemploymentRisk)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-steel-600">
        Najnowszy rocznik absolwentów w ELA, mediana i bezrobocie ważone liczbą absolwentów programów. Uczelnie z co
        najmniej 300 absolwentami.
      </p>
    </Section>
  )
}
