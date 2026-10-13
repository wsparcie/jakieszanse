import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Building2, Filter } from 'lucide-react'
import { useUniversities, useUniversityCities } from '../hooks/useUniversities'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { UniTypeBadge } from '../components/ui/Badge'

const UNIVERSITY_TYPES = [
  { value: '', label: 'Wszystkie' },
  { value: 'PUBLIC', label: 'Publiczne' },
  { value: 'PRIVATE', label: 'Prywatne' },
]

export default function Universities() {
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, error } = useUniversities({
    search: search || undefined,
    city: city || undefined,
    type: type || undefined,
    page,
    limit: 15,
  })

  const { data: cities } = useUniversityCities()

  if (error) return <ErrorMessage />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Uczelnie</h1>
        <p className="text-gray-400">Przeglądaj polskie uczelnie wyższe</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Szukaj uczelni..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="input pl-10"
            />
          </div>
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value)
              setPage(1)
            }}
            className="input w-auto min-w-36"
          >
            <option value="">Wszystkie miasta</option>
            {cities?.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value)
              setPage(1)
            }}
            className="input w-auto min-w-36"
          >
            {UNIVERSITY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        {data && (
          <p className="text-gray-500 text-sm mt-3">
            Znaleziono {data.total} uczelni
          </p>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <PageLoader />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data?.data.map((uni) => (
              <Link
                key={uni.id}
                to={`/uczelnie/${uni.slug}`}
                className="card hover:border-brand-500/50 hover:bg-surface-700 transition-all duration-200 group"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-brand-900/40 rounded-lg flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-100 group-hover:text-white text-sm leading-snug">
                      {uni.name}
                    </h3>
                    <p className="text-gray-500 text-xs mt-0.5">{uni.city}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <UniTypeBadge type={uni.type} />
                  <span className="text-gray-500 text-xs">
                    {uni._count?.programs ?? 0} kierunków
                  </span>
                </div>
                {uni.description && (
                  <p className="text-gray-500 text-xs mt-2 line-clamp-2">
                    {uni.description}
                  </p>
                )}
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-sm px-3 py-1.5"
              >
                Poprzednia
              </button>
              <span className="text-gray-400 text-sm">
                Strona {page} z {data.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="btn-secondary text-sm px-3 py-1.5"
              >
                Następna
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
