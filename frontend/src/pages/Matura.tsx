import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Calculator, BarChart3, Plus, Trash2 } from 'lucide-react'
import { maturaApi } from '../api/matura'
import { MaturaDistributionChart } from '../components/charts/MaturaChart'
import { ChanceBadge } from '../components/ui/Badge'
import { PageLoader, ErrorMessage } from '../components/ui/LoadingSpinner'
import { Link } from 'react-router-dom'
import type { ProgramMatch } from '../types'

const SUBJECTS = [
  'Język polski',
  'Matematyka',
  'Język angielski',
  'Język niemiecki',
  'Język rosyjski',
  'Biologia',
  'Chemia',
  'Fizyka',
  'Informatyka',
  'Historia',
  'WOS',
  'Geografia',
  'Historia sztuki',
  'Historia muzyki',
  'Wiedza o tańcu',
  'Filozofia',
  'Łacina',
]

interface ScoreEntry {
  subject: string
  level: 'BASIC' | 'EXTENDED'
  score: number
}

export default function Matura() {
  const [activeTab, setActiveTab] = useState<'stats' | 'calculator'>('stats')
  const [selectedYear, setSelectedYear] = useState<number>(2024)
  const [selectedSubject, setSelectedSubject] = useState<string>('Matematyka')
  const [scores, setScores] = useState<ScoreEntry[]>([
    { subject: 'Matematyka', level: 'EXTENDED', score: 75 },
    { subject: 'Język polski', level: 'BASIC', score: 80 },
  ])

  const { data: years } = useQuery({
    queryKey: ['matura-years'],
    queryFn: maturaApi.getYears,
    staleTime: 1000 * 60 * 10,
  })

  const { data: subjects } = useQuery({
    queryKey: ['matura-subjects'],
    queryFn: maturaApi.getSubjects,
    staleTime: 1000 * 60 * 10,
  })

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['matura-stats', selectedYear, selectedSubject],
    queryFn: () => maturaApi.getStatsBySubject(selectedYear, selectedSubject),
    enabled: !!selectedYear && !!selectedSubject,
    staleTime: 1000 * 60 * 5,
  })

  const calculateMutation = useMutation({
    mutationFn: () => maturaApi.calculate(scores),
  })

  const addScore = () => {
    setScores([
      ...scores,
      { subject: SUBJECTS[0], level: 'EXTENDED', score: 50 },
    ])
  }

  const removeScore = (idx: number) => {
    setScores(scores.filter((_, i) => i !== idx))
  }

  const updateScore = (
    idx: number,
    field: keyof ScoreEntry,
    value: string | number,
  ) => {
    setScores(scores.map((s, i) => (i === idx ? { ...s, [field]: value } : s)))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Matura</h1>
        <p className="text-gray-400">
          Sprawdź statystyki egzaminów i oblicz swoje szanse
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-800 rounded-lg p-1 w-fit">
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'stats' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <BarChart3 className="w-4 h-4" /> Statystyki
        </button>
        <button
          onClick={() => setActiveTab('calculator')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'calculator' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <Calculator className="w-4 h-4" /> Kalkulator szans
        </button>
      </div>

      {/* Stats tab */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-gray-400 text-sm mb-1">Rok</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="input w-auto"
                >
                  {(years ?? [2024, 2023, 2022, 2021, 2020]).map(
                    (y: number) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div className="flex-1 min-w-48">
                <label className="block text-gray-400 text-sm mb-1">
                  Przedmiot
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="input"
                >
                  {(subjects ?? SUBJECTS).map((s: string) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {statsLoading ? (
            <PageLoader />
          ) : stats ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {stats.map(
                (stat: {
                  level: string
                  avgScore: number
                  p25Score: number
                  p50Score: number
                  p75Score: number
                  p90Score: number
                  graduates: number
                }) => (
                  <div key={stat.level} className="card space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-100">
                        Poziom{' '}
                        {stat.level === 'BASIC' ? 'podstawowy' : 'rozszerzony'}
                      </h3>
                      <span className="text-gray-500 text-sm">
                        {stat.graduates?.toLocaleString('pl-PL')} zdających
                      </span>
                    </div>
                    <MaturaDistributionChart stat={stat as any} />
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: 'Śr.', value: stat.avgScore },
                        { label: 'P25', value: stat.p25Score },
                        { label: 'P50', value: stat.p50Score },
                        { label: 'P75', value: stat.p75Score },
                      ].map(({ label, value }) => (
                        <div
                          key={label}
                          className="bg-surface-700 rounded-lg p-2"
                        >
                          <div className="text-brand-400 font-bold">
                            {value?.toFixed(1) ?? '—'}
                          </div>
                          <div className="text-gray-500 text-xs">{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ),
              )}
            </div>
          ) : (
            <div className="card text-center text-gray-500 py-8">
              Brak danych dla wybranego przedmiotu i roku
            </div>
          )}
        </div>
      )}

      {/* Calculator tab */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold text-gray-100 mb-4">
              Twoje wyniki maturalne
            </h2>
            <div className="space-y-3">
              {scores.map((entry, idx) => (
                <div key={idx} className="flex items-center gap-3 flex-wrap">
                  <select
                    value={entry.subject}
                    onChange={(e) =>
                      updateScore(idx, 'subject', e.target.value)
                    }
                    className="input flex-1 min-w-40"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={entry.level}
                    onChange={(e) => updateScore(idx, 'level', e.target.value)}
                    className="input w-auto"
                  >
                    <option value="BASIC">Podstawowy</option>
                    <option value="EXTENDED">Rozszerzony</option>
                  </select>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={entry.score}
                      onChange={(e) =>
                        updateScore(idx, 'score', Number(e.target.value))
                      }
                      className="input w-20 text-center"
                    />
                    <span className="text-gray-500 text-sm">%</span>
                  </div>
                  <button
                    onClick={() => removeScore(idx)}
                    className="text-gray-600 hover:text-red-400 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={addScore}
                className="btn-secondary text-sm flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Dodaj przedmiot
              </button>
              <button
                onClick={() => calculateMutation.mutate()}
                disabled={calculateMutation.isPending || scores.length === 0}
                className="btn-primary text-sm"
              >
                {calculateMutation.isPending ? 'Obliczam...' : 'Oblicz szanse'}
              </button>
            </div>
          </div>

          {calculateMutation.isError && (
            <ErrorMessage message="Błąd obliczania szans. Spróbuj ponownie." />
          )}

          {calculateMutation.data && (
            <div className="card">
              <h2 className="text-base font-semibold text-gray-100 mb-4">
                Twoje szanse rekrutacyjne
              </h2>
              {calculateMutation.data.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  Brak wyników — upewnij się, że podałeś wyniki ze wszystkich
                  wymaganych przedmiotów
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-surface-600">
                        <th className="text-left py-2 pr-4 text-gray-400">
                          Kierunek
                        </th>
                        <th className="text-left py-2 pr-4 text-gray-400">
                          Uczelnia
                        </th>
                        <th className="text-right py-2 pr-4 text-gray-400">
                          Próg pkt
                        </th>
                        <th className="text-right py-2 pr-4 text-gray-400">
                          Twoje pkt
                        </th>
                        <th className="text-right py-2 text-gray-400">
                          Szanse
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {calculateMutation.data.map((m: ProgramMatch) => (
                        <tr
                          key={m.programId}
                          className="border-b border-surface-700 hover:bg-surface-700/50"
                        >
                          <td className="py-3 pr-4">
                            <Link
                              to={`/kierunki/${m.fieldSlug}`}
                              className="text-brand-400 hover:text-brand-300"
                            >
                              {m.fieldName}
                            </Link>
                          </td>
                          <td className="py-3 pr-4">
                            <Link
                              to={`/uczelnie/${m.universitySlug}`}
                              className="text-gray-300 hover:text-gray-100 text-xs"
                            >
                              {m.universityName}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 text-right text-gray-400">
                            {m.pointThreshold ?? '—'}
                          </td>
                          <td className="py-3 pr-4 text-right text-white font-medium">
                            {m.calculatedPoints.toFixed(1)}
                          </td>
                          <td className="py-3 text-right">
                            <ChanceBadge chance={m.chanceOfGettingIn} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
