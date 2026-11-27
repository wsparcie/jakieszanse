import { useQuery } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { statisticsApi } from '../../api/statistics'
import type { EmploymentStats, ProgramYearlyStats, RecruitmentDeadline } from '../../types'
import { change, date, months, pct, pln, plnShort, pointsChange, MODE_LABELS, PROFILE_LABELS, num } from '../../lib/format'
import { Delta } from '../ui/Card'
import { SampleBadge } from '../ui/Badge'
import { CompareToggle } from '../ui/Actions'
import { LoadingSpinner, Empty } from '../ui/LoadingSpinner'
import { TrendChart } from '../charts/TrendChart'
import { SalarySpread } from '../charts/SalarySpread'

/**
 * Everything about one programme, README's "przed" (before: admission, cohorts) and "po"
 * (after: graduates on the labour market). Loads the full history on open.
 */
export function ProgramDetail({ programId }: { programId: number }) {
  const { pathname } = useLocation()
  const { data, isLoading, error } = useQuery({
    queryKey: ['program', programId],
    queryFn: () => statisticsApi.comparePrograms([programId]),
  })

  if (isLoading) return <LoadingSpinner className="py-10" />
  const program = data?.[0]
  if (error || !program) return <Empty>Nie udało się wczytać programu.</Empty>

  const employment = [...(program.employmentStats ?? [])].sort((a, b) => a.year - b.year)
  const cohorts = [...(program.yearlyStats ?? [])].sort((a, b) => b.year - a.year)
  const latest = employment[employment.length - 1]
  // The newest graduation year observed for at least three years after the diploma
  const path = [...employment].reverse().find((e) => (e.medianSalaryByYear?.length ?? 0) >= 3)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-5">
        <h3 className="text-xl font-bold">Przed studiami</h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <Fact label="Tryb">{MODE_LABELS[program.mode] ?? program.mode}</Fact>
          <Fact label="Profil">{program.profile ? PROFILE_LABELS[program.profile] ?? program.profile : '—'}</Fact>
          <Fact label="Semestry">{program.durationSemesters ?? '—'}</Fact>
          <Fact label="ECTS">{program.ects ?? '—'}</Fact>
          {program.unitName && <Fact label="Jednostka" wide>{program.unitName}</Fact>}
          {program.startDate && <Fact label="Data uruchomienia">{date(program.startDate)}</Fact>}
          {program.maturaSubjects.length > 0 && (
            <Fact label="Przedmioty maturalne" wide>
              {program.maturaSubjects.join(', ')}
            </Fact>
          )}
          {program.specializations.length > 0 && (
            <Fact label="Specjalności" wide>
              {program.specializations.join(', ')}
            </Fact>
          )}
        </dl>
        <div className="flex flex-wrap gap-2">
          {program.programUrl && (
            <a href={program.programUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Strona kierunku <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {!pathname.startsWith('/program/') && (
            <Link to={`/program/${program.id}`} className="btn-secondary">
              Otwórz osobną stronę
            </Link>
          )}
          <CompareToggle programId={program.id} />
        </div>

        <Admission cohorts={cohorts} />
        <Deadlines deadlines={program.recruitmentDeadlines ?? []} />
        <Cohorts cohorts={cohorts} />
      </div>

      <div className="space-y-5">
        <h3 className="text-xl font-bold">Po studiach</h3>
        {!latest ? (
          <Empty>Ten program nie ma jeszcze absolwentów w danych ELA.</Empty>
        ) : (
          <>
            <p className="text-sm text-steel-600">
              Absolwenci z roku {latest.year}: {num(latest.graduatesCount)} osób. Źródło: ELA.
            </p>
            <Outcomes e={latest} />
            <SalarySpread
              q1={latest.salaryQ1}
              q2={latest.salaryQ2}
              median={latest.medianSalary}
              q3={latest.salaryQ3}
              q4={latest.salaryQ4}
            />
            {path && (
              <div>
                <p className="stat-label mb-2">
                  Mediana wynagrodzeń w kolejnych latach po dyplomie (absolwenci {path.year})
                </p>
                <TrendChart
                  kind="bar"
                  data={(path.medianSalaryByYear ?? []).map((value, i) => ({ label: `${i + 1}. rok`, value }))}
                  format={pln}
                  axisFormat={plnShort}
                  valueLabel="mediana"
                  height={180}
                />
              </div>
            )}
            {employment.length > 1 && (
              <div>
                <p className="stat-label mb-2">Mediana w 1. roku po dyplomie, kolejne roczniki</p>
                <TrendChart
                  data={employment.map((e) => ({ label: e.year, value: e.medianSalaryFirstYear ?? null }))}
                  format={pln}
                  axisFormat={plnShort}
                  valueLabel="mediana"
                  height={180}
                />
              </div>
            )}
          </>
        )}
      </div>

      {program.university && program.fieldOfStudy && (
        <p className="text-sm text-steel-600 lg:col-span-2">
          <Link to={`/uczelnie/${program.university.slug}`} className="link">
            {program.university.name}
          </Link>{' '}
          ·{' '}
          <Link to={`/kierunki/${program.fieldOfStudy.slug}`} className="link">
            {program.fieldOfStudy.name}
          </Link>
        </p>
      )}
    </div>
  )
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="stat-label">{label}</dt>
      <dd className="mt-0.5 font-medium text-navy-800">{children}</dd>
    </div>
  )
}

/** "Po": the README's labour-market measures, with year-on-year changes. */
export function Outcomes({ e }: { e: EmploymentStats }) {
  const rows: [string, React.ReactNode, React.ReactNode?][] = [
    ['Mediana wynagrodzeń', pln(e.medianSalary)],
    [
      'Mediana w 1. roku',
      pln(e.medianSalaryFirstYear),
      <Delta value={change(e.salaryDynamics)} good={(e.salaryDynamics ?? 0) >= 0} />,
    ],
    ['Względny wskaźnik zarobków', num(e.relativeWageIndex, 2)],
    [
      'Ryzyko bezrobocia',
      pct(e.unemploymentRisk),
      <Delta value={pointsChange(e.unemploymentDynamics)} good={(e.unemploymentDynamics ?? 0) <= 0} />,
    ],
    ['Względny wskaźnik bezrobocia', num(e.relativeUnemploymentIndex, 2)],
    [
      'Czas szukania 1. pracy',
      months(e.avgJobSearchTimeMonths),
      e.avgJobSearchTimeDynamics != null && (
        <Delta
          value={`${e.avgJobSearchTimeDynamics > 0 ? '+' : '−'}${num(Math.abs(e.avgJobSearchTimeDynamics), 1)} mies.`}
          good={e.avgJobSearchTimeDynamics <= 0}
        />
      ),
    ],
    ['Pracowało w 1. roku', pct(e.workingInFirstYearPct)],
    ['Przepracowane miesiące w 1. roku', pct(e.workTimePercent)],
    ['Pracowało przed dyplomem', pct(e.hadWorkExperiencePct)],
    ['Studiowało dalej po dyplomie', pct(e.hadStudyExperiencePct)],
  ]
  return (
    <dl className="divide-y divide-navy-800/10 rounded-2xl border border-navy-800/15 bg-white/50 text-sm">
      {rows.map(([label, value, delta]) => (
        <div key={label} className="flex items-baseline justify-between gap-3 px-4 py-2">
          <dt className="text-steel-600">{label}</dt>
          <dd className="flex items-baseline gap-2 text-right font-semibold text-navy-800">
            {delta && <span className="text-xs">{delta}</span>}
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Thresholds, places and applicants: not in ELA, so sample data. */
function Admission({ cohorts }: { cohorts: ProgramYearlyStats[] }) {
  const rows = cohorts.filter((c) => c.pointThreshold != null || c.acceptanceLimit != null)
  if (rows.length === 0) return null
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <p className="stat-label">Rekrutacja</p>
        <SampleBadge />
      </div>
      <div className="relative overflow-x-auto">
        <table className="table-retro">
          <thead>
            <tr>
              <th>Rok</th>
              <th className="text-right">Próg</th>
              <th className="text-right">Miejsca</th>
              <th className="text-right">Chętni</th>
              <th className="text-right">Na miejsce</th>
              <th className="text-right">Szansa</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.year}>
                <td>{c.year}</td>
                <td className="text-right">{c.pointThreshold != null ? `${num(c.pointThreshold, 1)} pkt` : '—'}</td>
                <td className="text-right">{num(c.acceptanceLimit)}</td>
                <td className="text-right">{num(c.applicantsCount)}</td>
                <td className="text-right">
                  {c.applicantsCount && c.acceptanceLimit ? num(c.applicantsCount / c.acceptanceLimit, 1) : '—'}
                </td>
                <td className="text-right font-semibold">
                  {c.applicantsCount && c.acceptanceLimit
                    ? pct(Math.min(1, c.acceptanceLimit / c.applicantsCount), 0)
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Deadlines({ deadlines }: { deadlines: RecruitmentDeadline[] }) {
  if (deadlines.length === 0) return null
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <p className="stat-label">Terminy rekrutacji</p>
        <SampleBadge />
      </div>
      <ul className="space-y-1 text-sm">
        {deadlines.map((d) => (
          <li key={d.id} className="flex flex-wrap justify-between gap-2">
            <span className="font-semibold text-navy-800">
              {d.year}, tura {d.phase}
            </span>
            <span className="text-steel-600">
              {date(d.startDate, { day: 'numeric', month: 'short' })} – {date(d.endDate, { day: 'numeric', month: 'short' })}
              {d.resultsDate && `, wyniki ${date(d.resultsDate, { day: 'numeric', month: 'short' })}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** ELA's students data: how many started, dropped out and finished. */
function Cohorts({ cohorts }: { cohorts: ProgramYearlyStats[] }) {
  const rows = cohorts.filter((c) => c.enrolledCount != null)
  if (rows.length === 0) return null
  return (
    <div>
      <p className="stat-label mb-2">Studenci według roku rozpoczęcia (ELA)</p>
      <div className="relative overflow-x-auto">
        <table className="table-retro">
          <thead>
            <tr>
              <th>Start</th>
              <th className="text-right">Studentów</th>
              <th className="text-right">Rezygnacje</th>
              <th className="text-right">Dyplom w terminie</th>
              <th className="text-right" title="Dyplom najpóźniej dwa lata po terminie">
                Szansa ukończenia
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.year}>
                <td>{c.year}</td>
                <td className="text-right">{num(c.enrolledCount)}</td>
                <td className="text-right">{pct(c.dropoutRate)}</td>
                <td className="text-right">{pct(c.onTimeRate)}</td>
                <td className="text-right font-semibold">{pct(c.completionRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-steel-600">
        Ostatnie roczniki jeszcze studiują, więc nie mają odsetka dyplomów.
      </p>
    </div>
  )
}
