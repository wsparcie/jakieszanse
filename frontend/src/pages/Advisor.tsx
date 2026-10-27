import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { aiApi, ChatMessage } from '../api/ai'
import { PageHeader } from '../components/ui/Card'
import { StripeMark } from '../components/brand/Logo'
import { useAuth } from '../context/AuthContext'

const STARTERS = [
  'Lubię matematykę i biologię. Jakie kierunki warto rozważyć?',
  'Czym różni się informatyka na politechnice i na uniwersytecie?',
  'Jak wybrać między studiami stacjonarnymi a niestacjonarnymi?',
]

// The API accepts at most 20 messages; older ones drop off the front.
const HISTORY = 20

/** Doradca AI: a chat about choosing studies. */
export default function Advisor() {
  const { isAuthenticated } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const end = useRef<HTMLDivElement>(null)

  const send = useMutation({
    mutationFn: (history: ChatMessage[]) => aiApi.chat(history.slice(-HISTORY)),
    onSuccess: (text) => setMessages((m) => [...m, { role: 'assistant', content: text }]),
  })

  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), [messages, send.isPending])

  const ask = (text: string) => {
    const content = text.trim().slice(0, 2000)
    if (!content || send.isPending) return
    const next = [...messages, { role: 'user' as const, content }]
    setMessages(next)
    setDraft('')
    send.mutate(next)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Doradca AI"
        lead="Zapytaj o kierunki, uczelnie albo rekrutację. Doradca nie zna aktualnych progów: sprawdzaj je na stronach uczelni."
      />

      {!isAuthenticated ? (
        <div className="card text-navy-800">
          <Link to="/login" className="link">
            Zaloguj się
          </Link>{' '}
          albo{' '}
          <Link to="/rejestracja" className="link">
            załóż konto
          </Link>
          , aby rozmawiać z doradcą.
        </div>
      ) : (
        <div className="card flex min-h-[28rem] flex-col p-0">
          <div className="flex-1 space-y-4 overflow-y-auto p-6" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-steel-600">Na przykład:</p>
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="block w-full rounded-2xl border border-navy-800/20 bg-white/60 px-4 py-3 text-left text-sm text-navy-800 hover:border-navy-800"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-navy-800 px-4 py-3 text-cream-50">
                  {m.content}
                </div>
              ) : (
                <div key={i} className="flex max-w-[90%] gap-3">
                  <StripeMark className="mt-1 h-7 w-7 shrink-0 text-cream-50" />
                  <div className="whitespace-pre-line rounded-3xl rounded-tl-md border border-navy-800/15 bg-white/70 px-4 py-3 text-navy-800">
                    {m.content}
                  </div>
                </div>
              ),
            )}
            {send.isPending && <p className="text-sm text-steel-600">Doradca pisze…</p>}
            {send.isError && <p className="text-sm text-tomato-700">Nie udało się wysłać. Spróbuj ponownie.</p>}
            <div ref={end} />
          </div>
          <form
            className="flex gap-2 border-t-2 border-navy-800 p-4"
            onSubmit={(e) => {
              e.preventDefault()
              ask(draft)
            }}
          >
            <label htmlFor="advisor-input" className="sr-only">
              Twoje pytanie
            </label>
            <input
              id="advisor-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={2000}
              placeholder="Napisz pytanie…"
              className="input"
            />
            <button type="submit" className="btn-accent px-4" disabled={!draft.trim() || send.isPending}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Wyślij</span>
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
