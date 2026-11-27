import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { authApi } from '../api/auth'
import { AuthShell, Field, FormError } from '../components/layout/AuthShell'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [unverified, setUnverified] = useState(false)
  const [resent, setResent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setUnverified(false)
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err: any) {
      if (String(err?.response?.data?.message ?? '').toLowerCase().includes('not verified')) {
        setUnverified(true)
        setError('Konto nie jest jeszcze aktywne. Potwierdź e-mail z linku aktywacyjnego.')
      } else {
        setError('Nieprawidłowy e-mail lub hasło')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Zaloguj się"
      subtitle={
        <>
          Nie masz konta?{' '}
          <Link to="/rejestracja" className="link">
            Zarejestruj się
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <FormError>{error}</FormError>}
        <Field
          id="login-email"
          label="Adres e-mail"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="twoj@email.pl"
          autoComplete="email"
        />
        <Field
          id="login-password"
          label="Hasło"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
        />
        <button type="submit" disabled={loading} className="btn-accent w-full">
          {loading ? 'Logowanie…' : 'Zaloguj się'}
        </button>
        {unverified && (
          <div className="space-y-2">
            {resent && <p className="text-sm text-[#3f7a29]">Wysłaliśmy nowy link aktywacyjny.</p>}
            <button
              type="button"
              className="btn-secondary w-full"
              onClick={async () => {
                await authApi.resendVerification(email).catch(() => undefined)
                setResent(true)
              }}
            >
              Wyślij link aktywacyjny ponownie
            </button>
          </div>
        )}
        <Link to="/reset-password" className="link block text-center text-sm">
          Nie pamiętasz hasła?
        </Link>
      </form>
    </AuthShell>
  )
}
