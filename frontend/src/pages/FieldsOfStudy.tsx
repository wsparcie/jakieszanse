import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, BookOpen } from 'lucide-react'
import { useFieldsOfStudy } from '../hooks/useFieldsOfStudy'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { LevelBadge } from '../components/ui/Badge'
import { StudyLevel } from '../types'

const LEVELS: { value: string; label: string }[] = [
  { value: '', label: 'Wszystkie poziomy' },
  { value: 'BACHELOR', label: 'Licencjat / Inżynier' },
  { value: 'MASTER', label: 'Magister' },
  { value: 'UNIFIED', label: 'Jednolite magisterskie' },
  { value: 'PHD', label: 'Doktorat' },
  { value: 'POSTGRADUATE', label: 'Podyplomowe' },
]

export default function FieldsOfStudy() {
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, error } = useFieldsOfStudy({
    search: search || undefined,
    level: (level || undefined) as StudyLevel | undefined,
    page,
    limit: 18,
  })

  if (error) return <ErrorMessage />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Kierunki studiów</h1>
        <p className="text-gray-400">Znajdź kierunek odpowiedni dla siebie</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Szukaj kierunku..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="input pl-10"
            />
          </div>
          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value)
              setPage(1)
            }}
            className="input w-auto min-w-48"
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
        {data && (
          <p className="text-gray-500 text-sm mt-3">
            Znaleziono {data.total} kierunków
          </p>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <PageLoader />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {data?.data.map((field) => (
              <Link
                key={field.id}
                to={`/kierunki/${field.slug}`}
                className="card hover:border-brand-500/50 hover:bg-surface-700 transition-all duration-200 group"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-brand-900/40 rounded-lg flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-brand-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-100 group-hover:text-white text-sm leading-snug">
                      {field.name}
                    </h3>
                    {field.isced && (
                      <p className="text-gray-600 text-xs">
                        ISCED: {field.isced}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <LevelBadge level={field.level} />
                  <span className="text-gray-500 text-xs">
                    {field._count?.programs ?? 0} uczelni
                  </span>
                </div>
                {field.description && (
                  <p className="text-gray-500 text-xs mt-2 line-clamp-2">
                    {field.description}
                  </p>
                )}
              </Link>
            ))}
          </div>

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
