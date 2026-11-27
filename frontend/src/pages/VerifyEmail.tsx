import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { AuthShell, FormError } from '../components/layout/AuthShell'

/** Lands from the verification e-mail: consumes the token and starts the session. */
export default function VerifyEmail() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { verifyEmail, isAuthenticated } = useAuth()
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  // The token is single-use; under StrictMode (dev) the effect runs twice, so call it once.
  const started = useRef(false)

  useEffect(() => {
    if (isAuthenticated) {
      setState('ok')
      return
    }
    if (!token) {
      setState('error')
      return
    }
    if (started.current) return
    started.current = true
    verifyEmail(token)
      .then(() => setState('ok'))
      .catch(() => setState('error'))
  }, [token, verifyEmail, isAuthenticated])

  return (
    <AuthShell
      title={state === 'ok' ? 'Konto aktywowane' : 'Potwierdzenie e-maila'}
      subtitle={
        state === 'ok'
          ? 'Możesz już korzystać z konta — jesteś zalogowany.'
          : 'Sprawdzamy Twój link aktywacyjny.'
      }
    >
      {state === 'loading' && <p className="text-navy-800">Chwileczkę…</p>}
      {state === 'error' && (
        <div className="space-y-4">
          <FormError>Link jest nieprawidłowy lub wygasł.</FormError>
          <p className="text-sm text-navy-800">Zarejestruj się ponownie albo poproś o nowy link na stronie logowania.</p>
          <Link to="/login" className="btn-secondary w-full">
            Wróć do logowania
          </Link>
        </div>
      )}
      {state === 'ok' && (
        <Link to="/" className="btn-accent w-full">
          Przejdź do strony głównej
        </Link>
      )}
    </AuthShell>
  )
}
