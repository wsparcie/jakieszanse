import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Save, Trash2 } from 'lucide-react'
import { maturaApi, MaturaMatches } from '../api/matura'
import { usersApi } from '../api/users'
import { MaturaDistributionChart } from '../components/charts/MaturaChart'
import { MultiTrendChart } from '../components/charts/TrendChart'
import { ChanceBadge, SampleBadge } from '../components/ui/Badge'
import { DataSource, PageHeader, Section, StatCard } from '../components/ui/Card'
import { Empty, ErrorMessage, PageLoader } from '../components/ui/LoadingSpinner'
import { useAuth } from '../context/AuthContext'
import { useProfile } from '../hooks/useProfile'
import { MODE_LABELS, num } from '../lib/format'
import type { MaturaLevel, MaturaStats } from '../types'
import { useMeta } from '../hooks/useMeta'

const SUBJECTS = [
  'Język polski',
  'Matematyka',
  'Język angielski',
  'Język niemiecki',
  'Biologia',
  'Chemia',
  'Fizyka',
  'Informatyka',
  'Historia',
  'Wiedza o społeczeństwie',
  'Geografia',
  'Filozofia',
]

interface ScoreEntry {
  subject: string
  level: MaturaLevel
  score: number
}

export default function Matura() {
  useMeta(
    'Matura – wyniki, centyle i kalkulator szans | JakieSzanse',
    'Wyniki matur, centyle i kalkulator szans na dostanie się na studia.',
  )
  const [tab, setTab] = useState<'stats' | 'calculator'>('stats')
  return (
    <div className="space-y-6">
      <PageHeader
        title="Matura"
        lead="Wyniki egzaminów: średnie, centyle i liczba zdających. Kalkulator pokazuje, na które kierunki masz szanse."
      />
      <div className="flex gap-2" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'stats'} onClick={() => setTab('stats')} className={tab === 'stats' ? 'tab tab-active' : 'tab'}>
          Wyniki matur
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'calculator'}
          onClick={() => setTab('calculator')}
          className={tab === 'calculator' ? 'tab tab-active' : 'tab'}
        >
          Kalkulator szans
        </button>
      </div>
      {tab === 'stats' ? <Results /> : <Calculator />}
    </div>
  )
}

function Results() {
  const [subject, setSubject] = useState('Matematyka')
  const [year, setYear] = useState<number | null>(null)
  const { data: subjects } = useQuery({ queryKey: ['matura-subjects'], queryFn: maturaApi.getSubjects })
  const { data: history, isLoading } = useQuery({
    queryKey: ['matura-history', subject],
    queryFn: () => maturaApi.getSubjectHistory(subject),
  })

  const years = [...new Set((history ?? []).map((s) => s.year))].sort((a, b) => b - a)
  const shownYear = year && years.includes(year) ? year : years[0]
  const ofYear = (history ?? []).filter((s) => s.year === shownYear)
  const level = (l: MaturaLevel) => (history ?? []).filter((s) => s.level === l)
  const series = (['BASIC', 'EXTENDED'] as MaturaLevel[])
    .filter((l) => level(l).length > 1)
    .map((l) => ({
      name: l === 'BASIC' ? 'Poziom podstawowy' : 'Poziom rozszerzony',
      values: new Map(level(l).map((s) => [s.year, s.avgScore ?? null])),
    }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Przedmiot" value={subject} onChange={(e) => setSubject(e.target.value)} className="select w-auto min-w-56">
          {(subjects ?? SUBJECTS).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select aria-label="Rok" value={shownYear ?? ''} onChange={(e) => setYear(Number(e.target.value))} className="select w-auto">
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <SampleBadge />
      </div>

      {isLoading ? (
        <PageLoader />
      ) : ofYear.length === 0 ? (
        <Empty>Brak wyników dla tego przedmiotu.</Empty>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {ofYear.map((stat: MaturaStats) => (
            <Section key={stat.level} title={stat.level === 'BASIC' ? 'Poziom podstawowy' : 'Poziom rozszerzony'}>
              <div className="mb-4 grid grid-cols-3 gap-3">
                <StatCard label="Średnia" value={stat.avgScore != null ? `${num(stat.avgScore)}%` : '—'} tone="red" />
                <StatCard label="Mediana" value={stat.p50Score != null ? `${num(stat.p50Score)}%` : '—'} tone="orange" />
                <StatCard label="Zdających" value={num(stat.graduates)} tone="blue" />
              </div>
              <p className="stat-label mb-2">Centyle: tyle procent punktów ma najwyżej dana część zdających</p>
              <MaturaDistributionChart stat={stat} />
              <DataSource sample />
            </Section>
          ))}
        </div>
      )}

      {series.length > 0 && (
        <Section title={`Średni wynik: ${subject}, kolejne lata`}>
          <MultiTrendChart
            years={[...years].sort((a, b) => a - b)}
            series={series}
            format={(v) => `${num(v)}%`}
          />
          <DataSource sample years={years} />
        </Section>
      )}
    </div>
  )
}

function Calculator() {
  const { isAuthenticated } = useAuth()
  const { data: profile } = useProfile()
  const queryClient = useQueryClient()
  const [scores, setScores] = useState<ScoreEntry[]>([
    { subject: 'Matematyka', level: 'EXTENDED', score: 75 },
    { subject: 'Język polski', level: 'BASIC', score: 80 },
    { subject: 'Język angielski', level: 'EXTENDED', score: 85 },
  ])
  const [prefilled, setPrefilled] = useState(false)

  // Saved scores replace the example ones once, when the profile arrives.
  useEffect(() => {
    if (!prefilled && profile?.maturaScores.length) {
      setScores(profile.maturaScores.map(({ subject, level, score }) => ({ subject, level, score })))
      setPrefilled(true)
    }
  }, [profile, prefilled])

  const calculate = useMutation({ mutationFn: () => maturaApi.calculate(scores) })
  const save = useMutation({
    mutationFn: async () => {
      const year = new Date().getFullYear()
      const kept = new Set(scores.map((s) => `${s.subject}|${s.level}`))
      for (const old of profile?.maturaScores ?? []) {
        if (!kept.has(`${old.subject}|${old.level}`)) await usersApi.deleteMaturaScore(old.id)
      }
      for (const s of scores) await usersApi.saveMaturaScore({ ...s, year })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  })

  const update = (i: number, patch: Partial<ScoreEntry>) =>
    setScores(scores.map((s, j) => (j === i ? { ...s, ...patch } : s)))

  return (
    <div className="space-y-6">
      <Section title="Twoje wyniki">
        <div className="space-y-3">
          {scores.map((entry, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Przedmiot"
                value={entry.subject}
                onChange={(e) => update(i, { subject: e.target.value })}
                className="select min-w-48 flex-1"
              >
                {[...new Set([entry.subject, ...SUBJECTS])].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Poziom"
                value={entry.level}
                onChange={(e) => update(i, { level: e.target.value as MaturaLevel })}
                className="select w-auto"
              >
                <option value="BASIC">Podstawowy</option>
                <option value="EXTENDED">Rozszerzony</option>
              </select>
              <label className="flex items-center gap-2 text-sm text-steel-600">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={entry.score}
                  onChange={(e) => update(i, { score: Math.min(100, Math.max(0, Number(e.target.value))) })}
                  className="input w-24 text-center"
                  aria-label={`Wynik: ${entry.subject}`}
                />
                %
              </label>
              <button type="button" onClick={() => setScores(scores.filter((_, j) => j !== i))} className="btn-ghost px-2" title="Usuń">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Usuń przedmiot</span>
              </button>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setScores([...scores, { subject: SUBJECTS[4], level: 'EXTENDED', score: 50 }])}
            className="btn-secondary"
            disabled={scores.length >= 15}
          >
            <Plus className="h-4 w-4" /> Dodaj przedmiot
          </button>
          <button type="button" onClick={() => calculate.mutate()} disabled={calculate.isPending || !scores.length} className="btn-accent">
            {calculate.isPending ? 'Liczę…' : 'Oblicz szanse'}
          </button>
          {isAuthenticated ? (
            <button type="button" onClick={() => save.mutate()} disabled={save.isPending} className="btn-ghost">
              <Save className="h-4 w-4" /> {save.isSuccess ? 'Zapisano' : 'Zapisz w profilu'}
            </button>
          ) : (
            <Link to="/login" className="btn-ghost">
              Zaloguj się, aby zapisać wyniki
            </Link>
          )}
        </div>
        <p className="mt-4 text-xs text-steel-600">
          Punkty = najlepszy z wymaganych przedmiotów (poziom rozszerzony w całości, podstawowy × 0,6). Uczelnie liczą
          to różnie: sprawdź regulamin rekrutacji.
        </p>
      </Section>

      {calculate.isError && <ErrorMessage message="Nie udało się policzyć szans. Spróbuj ponownie." />}
      {calculate.data && <Matches result={calculate.data} />}
    </div>
  )
}

function Matches({ result }: { result: MaturaMatches }) {
  const { matches, considered, totalActive } = result
  return (
    <Section title="Twoje szanse" action={<SampleBadge />}>
      <p className="mb-3 text-sm text-steel-600">
        Kalkulator ocenił <strong>{num(considered)}</strong> z {num(totalActive)} aktywnych programów — tylko dla
        tylu znamy wymagane przedmioty maturalne. Pozostałe pomijamy, zamiast zgadywać.
      </p>
      {matches.length === 0 ? (
        <Empty>Brak programów z wymaganymi przedmiotami w bazie.</Empty>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="table-retro">
            <thead>
              <tr>
                <th>Kierunek</th>
                <th>Uczelnia</th>
                <th className="text-right">Próg</th>
                <th className="text-right">Twoje punkty</th>
                <th className="text-right">Szanse</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((m) => (
                <tr key={m.programId}>
                  <td>
                    <Link to={`/kierunki/${m.fieldSlug}`} className="font-semibold text-navy-800 hover:text-tomato-600">
                      {m.fieldName}
                    </Link>
                    <div className="text-xs text-steel-600">{MODE_LABELS[m.mode] ?? m.mode}</div>
                    <Link to={`/program/${m.programId}`} className="link text-xs">
                      Szczegóły programu
                    </Link>
                  </td>
                  <td>
                    <Link to={`/uczelnie/${m.universitySlug}`} className="text-navy-800 hover:text-tomato-600">
                      {m.universityName}
                    </Link>
                  </td>
                  <td className="text-right">{m.pointThreshold != null ? num(m.pointThreshold, 1) : '—'}</td>
                  <td className="text-right font-semibold">{num(m.calculatedPoints, 1)}</td>
                  <td className="text-right">
                    <ChanceBadge chance={m.chanceOfGettingIn} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-steel-600">
        Progi punktowe nie są publikowane w ELA; kalkulator działa na przykładowych progach kilku programów.
      </p>
    </Section>
  )
}
