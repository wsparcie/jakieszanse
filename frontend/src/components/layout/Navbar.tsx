import { Link } from 'react-router-dom'
import { Search, LogIn, LogOut, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/uczelnie?search=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <header className="h-16 bg-surface-600 border-b border-surface-500 flex items-center px-6 gap-4 sticky top-0 z-30">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 bg-gradient-brand rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">JS</span>
        </div>
        <span className="font-bold text-white hidden sm:block">
          JakieSzanse
        </span>
      </Link>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Szukaj uczelni lub kierunku..."
            className="input pl-10 py-2 text-sm"
          />
        </div>
      </form>

      {/* Auth */}
      <div className="flex items-center gap-2 shrink-0">
        {isAuthenticated ? (
          <>
            <span className="text-gray-400 text-sm hidden md:block">
              {user?.name ?? user?.email}
            </span>
            <button
              onClick={logout}
              className="btn-ghost p-2 rounded-lg"
              title="Wyloguj się"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="btn-ghost flex items-center gap-1.5 text-sm"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:block">Zaloguj</span>
            </Link>
            <Link
              to="/rejestracja"
              className="btn-primary text-sm flex items-center gap-1.5"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:block">Rejestracja</span>
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
