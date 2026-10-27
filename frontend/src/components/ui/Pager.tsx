import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pager({
  page,
  totalPages,
  onPage,
}: {
  page: number
  totalPages: number
  onPage: (page: number) => void
}) {
  if (totalPages <= 1) return null
  return (
    <nav className="flex items-center justify-center gap-3" aria-label="Strony">
      <button type="button" onClick={() => onPage(page - 1)} disabled={page === 1} className="btn-secondary px-3">
        <ChevronLeft className="h-4 w-4" />
        <span className="sr-only">Poprzednia</span>
      </button>
      <span className="text-sm font-semibold text-navy-800">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        className="btn-secondary px-3"
      >
        <ChevronRight className="h-4 w-4" />
        <span className="sr-only">Następna</span>
      </button>
    </nav>
  )
}
