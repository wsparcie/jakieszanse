import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { LogIn, LogOut, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) navigate(`/szukaj?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b-2 border-navy-800 bg-cream-100/95 px-4 backdrop-blur sm:px-8">
      <form onSubmit={handleSearch} className="mx-auto w-full max-w-xl" role="search">
        <label htmlFor="global-search" className="sr-only">
          Szukaj uczelni lub kierunku
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-500" />
          <input
            id="global-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Szukaj uczelni lub kierunku…"
            className="input pl-11"
          />
        </div>
      </form>

      <div className="flex shrink-0 items-center gap-2">
        {isAuthenticated ? (
          <>
            <Link
              to="/konto"
              className="hidden text-sm font-semibold text-navy-800 hover:text-tomato-600 md:block"
              title="Moje konto"
            >
              {user?.name ?? user?.email}
            </Link>
            <button type="button" onClick={logout} className="btn-ghost px-3" title="Wyloguj się">
              <LogOut className="h-4 w-4" />
              <span className="sr-only">Wyloguj się</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-ghost hidden px-3 sm:inline-flex">
              <LogIn className="h-4 w-4" /> Zaloguj
            </Link>
            <Link to="/rejestracja" className="btn-accent px-4">
              Załóż konto
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
