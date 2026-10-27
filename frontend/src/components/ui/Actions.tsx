import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { Bookmark, BookmarkCheck, Check, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCompare } from '../../context/CompareContext'
import { useSaved } from '../../hooks/useProfile'

/** "Obserwuj": puts the university or field on the user's start page. */
export function SaveButton({ kind, id }: { kind: 'university' | 'field'; id: number }) {
  const { isAuthenticated } = useAuth()
  const { saved, toggle } = useSaved(kind, id)

  if (!isAuthenticated) {
    return (
      <Link to="/login" className="btn-secondary" title="Zaloguj się, aby obserwować">
        <Bookmark className="h-4 w-4" /> Obserwuj
      </Link>
    )
  }
  return (
    <button
      type="button"
      onClick={() => toggle.mutate()}
      disabled={toggle.isPending}
      aria-pressed={saved}
      className={saved ? 'btn-primary' : 'btn-secondary'}
    >
      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      {saved ? 'Obserwujesz' : 'Obserwuj'}
    </button>
  )
}

/** Adds a programme to the comparison table, up to four. */
export function CompareToggle({ programId, small = false }: { programId: number; small?: boolean }) {
  const { has, toggle, full } = useCompare()
  const picked = has(programId)
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        toggle(programId)
      }}
      disabled={!picked && full}
      aria-pressed={picked}
      title={!picked && full ? 'Porównać można najwyżej cztery programy' : undefined}
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border-2 font-semibold transition-colors disabled:opacity-40',
        small ? 'px-2.5 py-0.5 text-xs' : 'px-4 py-2 text-sm',
        picked
          ? 'border-navy-800 bg-navy-800 text-cream-50'
          : 'border-navy-800/30 text-navy-800 hover:border-navy-800',
      )}
    >
      {picked ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      {picked ? 'W porównaniu' : 'Porównaj'}
    </button>
  )
}
