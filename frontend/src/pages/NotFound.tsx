import { Link } from 'react-router-dom'
import { StripeMark } from '../components/brand/Logo'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <StripeMark className="mb-6 h-28 w-28 text-cream-100" />
      <h1 className="text-7xl font-black text-tomato-600">404</h1>
      <p className="mt-2 text-lg font-semibold text-navy-800">Nie znaleziono strony</p>
      <p className="mb-8 mt-1 text-sm text-steel-600">Strona, której szukasz, nie istnieje lub została przeniesiona.</p>
      <Link to="/" className="btn-primary">
        Wróć na stronę główną
      </Link>
    </div>
  )
}
