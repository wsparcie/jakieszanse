import { Link, useSearchParams } from 'react-router-dom'
import { useFieldsOfStudy } from '../hooks/useFieldsOfStudy'
import { useUniversities } from '../hooks/useUniversities'
import { PageHeader, Section } from '../components/ui/Card'
import { LevelBadge, UniTypeBadge } from '../components/ui/Badge'
import { Empty, LoadingSpinner } from '../components/ui/LoadingSpinner'
import { num } from '../lib/format'

/** Results of the top bar search: universities and fields side by side. */
export default function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const universities = useUniversities({ search: q, limit: 10 })
  const fields = useFieldsOfStudy({ search: q, limit: 10 })

  return (
    <div className="space-y-6">
      <PageHeader title={`Szukasz: „${q}”`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title="Uczelnie"
          action={
            universities.data && universities.data.total > 10 ? (
              <Link to={`/uczelnie?search=${encodeURIComponent(q)}`} className="link text-sm">
                Wszystkie ({num(universities.data.total)})
              </Link>
            ) : undefined
          }
        >
          {universities.isLoading ? (
            <LoadingSpinner className="py-6" />
          ) : !universities.data?.data.length ? (
            <Empty>Brak uczelni.</Empty>
          ) : (
            <ul className="space-y-2">
              {universities.data.data.map((u) => (
                <li key={u.id}>
                  <Link to={`/uczelnie/${u.slug}`} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-cream-200/70">
                    <span className="flex-1">
                      <span className="block font-semibold text-navy-800">{u.name}</span>
                      <span className="block text-sm text-steel-600">{u.city}</span>
                    </span>
                    <UniTypeBadge type={u.type} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Kierunki">
          {fields.isLoading ? (
            <LoadingSpinner className="py-6" />
          ) : !fields.data?.data.length ? (
            <Empty>Brak kierunków.</Empty>
          ) : (
            <ul className="space-y-2">
              {fields.data.data.map((f) => (
                <li key={f.id}>
                  <Link to={`/kierunki/${f.slug}`} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-cream-200/70">
                    <span className="flex-1">
                      <span className="block font-semibold text-navy-800">{f.name}</span>
                      <span className="block text-sm text-steel-600">{num(f._count?.programs)} programów</span>
                    </span>
                    <LevelBadge level={f.level} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}
