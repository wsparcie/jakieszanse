import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { AuthShell, Field, FormError } from '../components/layout/AuthShell'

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
      setError(err?.response?.data?.message ?? 'Rejestracja nie powiodła się. Sprawdź dane i spróbuj ponownie.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Załóż konto"
      subtitle={
        <>
          Masz już konto?{' '}
          <Link to="/login" className="link">
            Zaloguj się
          </Link>
          . Z kontem obserwujesz kierunki i uczelnie, zapisujesz wyniki matury i rozmawiasz z doradcą AI.
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <FormError>{error}</FormError>}
        <Field
          id="register-name"
          label="Imię (opcjonalne)"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Jan"
          autoComplete="given-name"
          maxLength={100}
        />
        <Field
          id="register-email"
          label="Adres e-mail"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="twoj@email.pl"
          autoComplete="email"
        />
        <Field
          id="register-password"
          label="Hasło"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="min. 8 znaków"
          autoComplete="new-password"
        />
        <Field
          id="register-password2"
          label="Powtórz hasło"
          type="password"
          required
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
          placeholder="••••••••"
          autoComplete="new-password"
        />
        <button type="submit" disabled={loading} className="btn-accent w-full">
          {loading ? 'Tworzę konto…' : 'Załóż konto'}
        </button>
      </form>
    </AuthShell>
  )
}
