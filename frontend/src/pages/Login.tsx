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
  const [showResend, setShowResend] = useState(false)
  const [resent, setResent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setShowResend(false)
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch {
      // The API gives the same answer for a wrong password and an unverified account,
      // so offer the verification link without revealing which case applies.
      setError('Nieprawidłowy e-mail lub hasło. Jeśli konto nie jest jeszcze aktywne, potwierdź e-mail.')
      setShowResend(true)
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
        {showResend && (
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
