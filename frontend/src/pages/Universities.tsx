import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Search } from 'lucide-react'
import { useUniversities, useVoivodeships } from '../hooks/useUniversities'
import { PageHeader } from '../components/ui/Card'
import { PageLoader, ErrorMessage, Empty } from '../components/ui/LoadingSpinner'
import { UniTypeBadge } from '../components/ui/Badge'
import { Pager } from '../components/ui/Pager'
import { num } from '../lib/format'
import { useMeta } from '../hooks/useMeta'

const TYPES = [
  { value: '', label: 'Wszystkie typy' },
  { value: 'PUBLIC', label: 'Publiczne' },
  { value: 'PRIVATE', label: 'Niepubliczne' },
  { value: 'CHURCH', label: 'Kościelne' },
  { value: 'MILITARY', label: 'Wojskowe' },
]

export default function Universities() {
  useMeta('Uczelnie w Polsce – kierunki i statystyki | JakieSzanse', 'Lista uczelni z kierunkami, zarobkami i zatrudnieniem absolwentów według ELA.')
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') ?? '')
  const [voivodeship, setVoivodeship] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, error } = useUniversities({
    search: search || undefined,
    voivodeship: voivodeship || undefined,
    type: type || undefined,
    page,
    limit: 18,
  })
  const { data: voivodeships } = useVoivodeships()

  if (error) return <ErrorMessage />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Uczelnie"
        lead={data ? `${num(data.total)} uczelni z absolwentami lub studentami w danych ELA.` : undefined}
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-500" />
          <input
            type="search"
            aria-label="Szukaj uczelni"
            placeholder="Nazwa, skrót lub miasto…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="input pl-11"
          />
        </div>
        <select
          aria-label="Województwo"
          value={voivodeship}
          onChange={(e) => {
            setVoivodeship(e.target.value)
            setPage(1)
          }}
          className="select w-auto min-w-52"
        >
          <option value="">Cała Polska</option>
          {voivodeships?.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
        <select
          aria-label="Typ uczelni"
          value={type}
          onChange={(e) => {
            setType(e.target.value)
            setPage(1)
          }}
          className="select w-auto min-w-44"
        >
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <PageLoader />
      ) : !data?.data.length ? (
        <Empty>Żadna uczelnia nie pasuje do filtrów.</Empty>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.data.map((uni) => (
              <Link
                key={uni.id}
                to={`/uczelnie/${uni.slug}`}
                className="group flex flex-col rounded-3xl border-2 border-navy-800 bg-cream-50 p-5 transition-shadow hover:shadow-retro"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <UniTypeBadge type={uni.type} />
                  <span className="text-xs font-semibold text-steel-600">{num(uni._count?.programs)} programów</span>
                </div>
                <h2 className="font-display text-lg font-bold leading-snug text-navy-800 group-hover:text-tomato-600">
                  {uni.name}
                </h2>
                <p className="mt-auto flex items-center gap-1 pt-3 text-sm text-steel-600">
                  <MapPin className="h-4 w-4" />
                  {uni.city || '—'}
                  {uni.voivodeship && `, ${uni.voivodeship}`}
                </p>
              </Link>
            ))}
          </div>
          <Pager page={page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  )
}
