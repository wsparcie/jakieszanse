import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Download, LogOut, Trash2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usersApi } from '../api/users'
import { PageHeader, Section } from '../components/ui/Card'
import { FormError } from '../components/layout/AuthShell'
import { useMeta } from '../hooks/useMeta'

/** Account settings: export or delete your own data. */
export default function Account() {
  useMeta('Moje konto | JakieSzanse', 'Eksport i usunięcie konta w jakieszanse.pl.')
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'export' | 'delete' | null>(null)

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader title="Moje konto" />
        <div className="card text-navy-800">
          <Link to="/login" className="link">
            Zaloguj się
          </Link>
          , aby zarządzać kontem.
        </div>
      </div>
    )
  }

  const exportData = async () => {
    setError('')
    setBusy('export')
    try {
      const data = await usersApi.exportData()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'jakieszanse-moje-dane.json'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      setError('Nie udało się wyeksportować danych. Spróbuj ponownie.')
    } finally {
      setBusy(null)
    }
  }

  const deleteAccount = async () => {
    if (!window.confirm('Usunąć konto wraz z zapisanymi kierunkami i wynikami matury? Tej operacji nie można cofnąć.'))
      return
    setError('')
    setBusy('delete')
    try {
      await usersApi.deleteAccount()
      logout()
      navigate('/')
    } catch {
      setError('Nie udało się usunąć konta. Spróbuj ponownie.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Moje konto"
        lead={
          <>
            Zalogowano jako <strong>{user?.email}</strong>.
          </>
        }
      />
      {error && <FormError>{error}</FormError>}

      <Section title="Eksport danych">
        <p className="text-sm text-navy-800">
          Pobierz swoje dane (profil, zapisane kierunki i uczelnie, wyniki matury) w pliku JSON.
        </p>
        <button type="button" className="btn-secondary mt-3" onClick={exportData} disabled={busy !== null}>
          <Download className="h-4 w-4" /> {busy === 'export' ? 'Eksportuję…' : 'Pobierz moje dane'}
        </button>
      </Section>

      <Section title="Usunięcie konta">
        <p className="text-sm text-navy-800">
          Usunięcie konta trwale usuwa profil, zapisane kierunki i uczelnie oraz wyniki matury.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-accent" onClick={deleteAccount} disabled={busy !== null}>
            <Trash2 className="h-4 w-4" /> {busy === 'delete' ? 'Usuwam…' : 'Usuń konto'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => { logout(); navigate('/') }}>
            <LogOut className="h-4 w-4" /> Wyloguj się
          </button>
        </div>
      </Section>
    </div>
  )
}
