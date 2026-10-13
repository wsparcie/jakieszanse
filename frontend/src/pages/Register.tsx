import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { GraduationCap } from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== password2) {
      setError('Hasła nie są identyczne')
      return
    }
    if (password.length < 8) {
      setError('Hasło musi mieć co najmniej 8 znaków')
      return
    }
    setLoading(true)
    try {
      await register(email, password, name)
      navigate('/')
    } catch (err: any) {
      setError(
        err?.response?.data?.message ??
          'Rejestracja nie powiodła się. Sprawdź dane i spróbuj ponownie.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-brand-400 mb-6"
          >
            <GraduationCap className="w-8 h-8" />
            <span className="text-2xl font-bold text-white">JakieSzanse</span>
          </Link>
          <h1 className="text-xl font-semibold text-gray-100">Utwórz konto</h1>
          <p className="text-gray-500 text-sm mt-1">
            Masz już konto?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300">
              Zaloguj się
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && (
            <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <div>
            <label className="block text-gray-400 text-sm mb-1.5">
              Imię (opcjonalne)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              placeholder="Jan"
              autoComplete="given-name"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1.5">
              Adres e-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="twoj@email.pl"
              autoComplete="email"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1.5">Hasło</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="min. 8 znaków"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm mb-1.5">
              Powtórz hasło
            </label>
            <input
              type="password"
              required
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              className="input"
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Tworzę konto...' : 'Zarejestruj się'}
          </button>
          <p className="text-gray-600 text-xs text-center">
            Rejestrując się akceptujesz regulamin oraz politykę prywatności
            serwisu JakieSzanse.
          </p>
        </form>
      </div>
    </div>
  )
}
