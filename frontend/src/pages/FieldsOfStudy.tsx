import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useFieldsOfStudy } from '../hooks/useFieldsOfStudy'
import { PageHeader } from '../components/ui/Card'
import { PageLoader, ErrorMessage, Empty } from '../components/ui/LoadingSpinner'
import { LevelBadge } from '../components/ui/Badge'
import { Pager } from '../components/ui/Pager'
import { num, plural } from '../lib/format'
import { useMeta } from '../hooks/useMeta'

const LEVELS = [
  { value: '', label: 'Wszystkie poziomy' },
  { value: 'BACHELOR', label: 'I stopień (licencjat, inżynier)' },
  { value: 'MASTER', label: 'II stopień (magister)' },
  { value: 'UNIFIED', label: 'Jednolite magisterskie' },
]

export default function FieldsOfStudy() {
  useMeta('Kierunki studiów – zarobki i zatrudnienie | JakieSzanse', 'Kierunki studiów w Polsce z danymi ELA: zarobki, bezrobocie i ukończenie studiów.')
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, error } = useFieldsOfStudy({
    search: search || undefined,
    level: level || undefined,
    page,
    limit: 24,
  })

  if (error) return <ErrorMessage />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kierunki studiów"
        lead={
          data
            ? `${num(data.total)} kierunków, od najczęściej prowadzonych. Każdy z danymi o absolwentach z ELA.`
            : undefined
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-500" />
          <input
            type="search"
            aria-label="Szukaj kierunku"
            placeholder="np. informatyka, psychologia, prawo…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="input pl-11"
          />
        </div>
        <select
          aria-label="Poziom studiów"
          value={level}
          onChange={(e) => {
            setLevel(e.target.value)
            setPage(1)
          }}
          className="select w-auto min-w-64"
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : !data?.data.length ? (
        <Empty>Żaden kierunek nie pasuje do wyszukiwania.</Empty>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.data.map((field) => {
              const count = field._count?.programs ?? 0
              return (
                <Link
                  key={field.id}
                  to={`/kierunki/${field.slug}`}
                  className="group flex flex-col rounded-3xl border-2 border-navy-800 bg-cream-50 p-5 transition-shadow hover:shadow-retro"
                >
                  <div className="mb-3">
                    <LevelBadge level={field.level} />
                  </div>
                  <h2 className="font-display text-lg font-bold leading-snug text-navy-800 group-hover:text-tomato-600">
                    {field.name}
                  </h2>
                  {field.domain && <p className="mt-1 text-sm text-steel-600">{field.domain}</p>}
                  <p className="mt-auto pt-3 text-sm font-semibold text-navy-700">
                    {num(count)} {plural(count, 'program', 'programy', 'programów')}
                  </p>
                </Link>
              )
            })}
          </div>
          <Pager page={page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  )
}
