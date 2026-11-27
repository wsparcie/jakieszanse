import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../api/auth'
import { AuthShell, Field, FormError } from '../components/layout/AuthShell'

/**
 * One page for both halves of password reset: without a token it asks for the e-mail
 * (and sends the link); with `?token=...` from the e-mail it sets a new password.
 */
export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  return token ? <SetPassword token={token} /> : <RequestLink />
}

function RequestLink() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.forgotPassword(email)
      setSent(true)
    } catch {
      setError('Nie udało się wysłać linku. Spróbuj ponownie.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Reset hasła"
      subtitle={
        <>
          Pamiętasz hasło?{' '}
          <Link to="/login" className="link">
            Zaloguj się
          </Link>
          .
        </>
      }
    >
      {sent ? (
        <p className="text-sm text-navy-800">
          Jeśli adres <strong>{email}</strong> jest zarejestrowany, wysłaliśmy link do ustawienia nowego hasła. Sprawdź
          też folder spam.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <FormError>{error}</FormError>}
          <Field
            id="reset-email"
            label="Adres e-mail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="twoj@email.pl"
            autoComplete="email"
          />
          <button type="submit" disabled={loading} className="btn-accent w-full">
            {loading ? 'Wysyłam…' : 'Wyślij link do resetu'}
          </button>
        </form>
      )}
    </AuthShell>
  )
}

function SetPassword({ token }: { token: string }) {
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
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
      await authApi.resetPassword(token, password)
      setDone(true)
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Link jest nieprawidłowy lub wygasł.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Ustaw nowe hasło" subtitle="Wpisz nowe hasło do swojego konta.">
      {done ? (
        <div className="space-y-4">
          <p className="text-sm text-[#3f7a29]">Hasło zostało zmienione.</p>
          <Link to="/login" className="btn-accent w-full">
            Zaloguj się
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <FormError>{error}</FormError>}
          <Field
            id="new-password"
            label="Nowe hasło"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min. 8 znaków"
            autoComplete="new-password"
          />
          <Field
            id="new-password2"
            label="Powtórz hasło"
            type="password"
            required
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          <button type="submit" disabled={loading} className="btn-accent w-full">
            {loading ? 'Zapisuję…' : 'Ustaw hasło'}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
