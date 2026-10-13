import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-900 flex flex-col items-center justify-center px-4 text-center">
      <GraduationCap className="w-16 h-16 text-brand-400/30 mb-6" />
      <h1 className="text-6xl font-bold text-brand-400 mb-2">404</h1>
      <p className="text-gray-300 text-lg mb-2">Nie znaleziono strony</p>
      <p className="text-gray-500 text-sm mb-8">
        Strona, której szukasz, nie istnieje lub została przeniesiona.
      </p>
      <Link to="/" className="btn-primary">
        Wróć na stronę główną
      </Link>
    </div>
  )
}
