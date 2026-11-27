import { useParams } from 'react-router-dom'
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { useUniversity } from '../hooks/useUniversities'
import { useMeta } from '../hooks/useMeta'
import { PageLoader, ErrorMessage, Empty } from '../components/ui/LoadingSpinner'
import { PageHeader, Section, StatCard } from '../components/ui/Card'
import { SampleBadge, UniTypeBadge } from '../components/ui/Badge'
import { SaveButton } from '../components/ui/Actions'
import { ProgramTable } from '../components/program/ProgramTable'
import { EventItem, NewsItem } from '../components/updates/Updates'
import type { UniversityProgram } from '../types'
import { date, num, plural, pln } from '../lib/format'

export default function UniversityDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { data: uni, isLoading, error } = useUniversity(slug!)

  useMeta(
    uni ? `${uni.name} – kierunki i statystyki absolwentów | JakieSzanse` : 'JakieSzanse – przewodnik po studiach',
    uni
      ? `${uni.name} (${uni.city}): kierunki studiów, zarobki i zatrudnienie absolwentów według ELA, terminy rekrutacji.`
      : undefined,
  )

  if (isLoading) return <PageLoader />
  if (error || !uni) return <ErrorMessage message="Nie znaleziono uczelni." />

  const { year, graduates, median } = latestTotals(uni.programs)
  const deadlines = groupDeadlines(uni.programs)

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={
          <>
            <UniTypeBadge type={uni.type} />
            {uni.foundedYear && <span className="text-sm text-steel-600">od {uni.foundedYear} r.</span>}
          </>
        }
        title={uni.name}
        lead={
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {[uni.address, uni.city, uni.voivodeship].filter(Boolean).join(', ') || '—'}
            </span>
            {uni.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-4 w-4" /> {uni.phone}
              </span>
            )}
            {uni.email && (
              <a href={`mailto:${uni.email}`} className="inline-flex items-center gap-1 hover:text-tomato-600">
                <Mail className="h-4 w-4" /> {uni.email}
              </a>
            )}
          </span>
        }
        actions={
          <>
            <SaveButton kind="university" id={uni.id} />
            {uni.website && (
              <a href={uni.website} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Strona uczelni <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </>
        }
      />

      {uni.description && <p className="max-w-3xl text-navy-800">{uni.description}</p>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Programy studiów" value={num(uni.programs.length)} tone="green" />
        <StatCard label={`Absolwenci ${year ?? ''}`} value={num(graduates)} tone="orange" />
        <StatCard label="Mediana wynagrodzeń" value={pln(median)} sub={`absolwenci ${year ?? ''}`} tone="red" />
        {uni.researchCount > 0 || uni.patentCount > 0 ? (
          <StatCard
            label="Prace naukowe / patenty"
            value={`${num(uni.researchCount)} / ${num(uni.patentCount)}`}
            sub={<SampleBadge />}
            tone="purple"
          />
        ) : (
          <StatCard label="Kierunki" value={num(new Set(uni.programs.map((p) => p.fieldId)).size)} tone="purple" />
        )}
      </div>

      <Section title="Kierunki">
        <ProgramTable programs={uni.programs} by="field" />
      </Section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section title="Terminy rekrutacji" action={deadlines.length > 0 ? <SampleBadge /> : undefined}>
          {deadlines.length === 0 ? (
            <Empty>Brak terminów w bazie: sprawdź stronę uczelni.</Empty>
          ) : (
            <ul className="space-y-3 text-sm">
              {deadlines.map((d) => (
                <li key={d.key}>
                  <p className="font-semibold text-navy-800">
                    {d.year}, tura {d.phase}
                  </p>
                  <p className="text-steel-600">
                    {date(d.startDate, { day: 'numeric', month: 'long' })} –{' '}
                    {date(d.endDate, { day: 'numeric', month: 'long' })} · {d.count} {plural(d.count, 'kierunek', 'kierunki', 'kierunków')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Akademiki" action={uni.dormitories.length > 0 ? <SampleBadge /> : undefined}>
          {uni.dormitories.length === 0 ? (
            <Empty>Brak akademików w bazie.</Empty>
          ) : (
            <ul className="space-y-3">
              {uni.dormitories.map((dorm) => (
                <li key={dorm.id} className="rounded-2xl border border-navy-800/15 bg-white/50 p-3 text-sm">
                  <p className="font-semibold text-navy-800">{dorm.name}</p>
                  {dorm.address && <p className="text-steel-600">{dorm.address}</p>}
                  <p className="mt-1 flex flex-wrap gap-x-4 text-steel-600">
                    {dorm.monthlyPrice != null && <span>{pln(dorm.monthlyPrice)}/mies.</span>}
                    {dorm.capacity != null && <span>{num(dorm.capacity)} miejsc</span>}
                  </p>
                  {dorm.applicationDeadline && (
                    <p className="mt-1 font-semibold text-tomato-700">Wnioski do {date(dorm.applicationDeadline)}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Organizacje studenckie" action={uni.studentOrgs.length > 0 ? <SampleBadge /> : undefined}>
          {uni.studentOrgs.length === 0 ? (
            <Empty>Brak organizacji w bazie.</Empty>
          ) : (
            <ul className="space-y-3 text-sm">
              {uni.studentOrgs.map((org) => (
                <li key={org.id}>
                  <p className="font-semibold text-navy-800">
                    {org.website ? (
                      <a href={org.website} target="_blank" rel="noopener noreferrer" className="hover:text-tomato-600">
                        {org.name}
                      </a>
                    ) : (
                      org.name
                    )}
                    {org.category && <span className="ml-2 text-xs font-normal text-steel-600">{org.category}</span>}
                  </p>
                  {org.description && <p className="text-steel-600">{org.description}</p>}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Aktualności">
          {uni.news.length === 0 ? (
            <Empty>Brak aktualności.</Empty>
          ) : (
            <ul className="space-y-3">
              {uni.news.map((n) => (
                <NewsItem key={n.id} item={n} showUniversity={false} />
              ))}
            </ul>
          )}
        </Section>
        <Section title="Wydarzenia">
          {uni.events.length === 0 ? (
            <Empty>Brak nadchodzących wydarzeń.</Empty>
          ) : (
            <ul className="space-y-3">
              {uni.events.map((ev) => (
                <EventItem key={ev.id} ev={ev} showUniversity={false} />
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}

/** Graduates and graduate-weighted median pay of the newest graduation year. */
function latestTotals(programs: UniversityProgram[]) {
  const latest = programs.map((p) => p.employmentStats?.[0]).filter(Boolean)
  const year = Math.max(0, ...latest.map((e) => e!.year)) || null
  const rows = latest.filter((e) => e!.year === year)
  const graduates = rows.reduce((sum, e) => sum + (e!.graduatesCount ?? 0), 0)
  const weight = rows.reduce((sum, e) => sum + (e!.medianSalary != null ? e!.graduatesCount ?? 0 : 0), 0)
  const median = weight
    ? rows.reduce((sum, e) => sum + (e!.medianSalary ?? 0) * (e!.graduatesCount ?? 0), 0) / weight
    : null
  return { year, graduates: rows.length ? graduates : null, median }
}

/** The same round of recruitment usually covers many programmes: one line per round. */
function groupDeadlines(programs: UniversityProgram[]) {
  const rounds = new Map<string, { key: string; year: number; phase: number; startDate?: string | null; endDate?: string | null; count: number }>()
  for (const p of programs) {
    for (const d of p.recruitmentDeadlines ?? []) {
      const key = `${d.year}-${d.phase}-${d.startDate}-${d.endDate}`
      const round = rounds.get(key) ?? { key, year: d.year, phase: d.phase, startDate: d.startDate, endDate: d.endDate, count: 0 }
      round.count++
      rounds.set(key, round)
    }
  }
  return [...rounds.values()].sort((a, b) => a.year - b.year || a.phase - b.phase)
}
