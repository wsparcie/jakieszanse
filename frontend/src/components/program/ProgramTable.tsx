import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { UniversityProgram } from '../../types'
import { LEVEL_LABELS, MODE_LABELS, num, pct, pln } from '../../lib/format'
import { CompareToggle } from '../ui/Actions'
import { Empty } from '../ui/LoadingSpinner'
import { ProgramDetail } from './ProgramDetail'

type SortKey = 'name' | 'graduates' | 'salary' | 'risk' | 'completion'

const PAGE = 25

/**
 * Programmes of a university (rows named by field) or of a field (rows named by university),
 * with the latest ELA numbers. A row opens the programme's full details underneath.
 */
export function ProgramTable({ programs, by }: { programs: UniversityProgram[]; by: 'field' | 'university' }) {
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('')
  const [sort, setSort] = useState<SortKey>('graduates')
  const [desc, setDesc] = useState(true)
  const [open, setOpen] = useState<number | null>(null)
  const [limit, setLimit] = useState(PAGE)

  const rows = useMemo(() => {
    const name = (p: UniversityProgram) =>
      by === 'field' ? `${p.fieldOfStudy?.name} ${LEVEL_LABELS[p.fieldOfStudy?.level ?? '']}` : (p.university?.name ?? '')
    const value = (p: UniversityProgram): number | string | null => {
      const e = p.employmentStats?.[0]
      if (sort === 'name') return name(p)
      if (sort === 'graduates') return e?.graduatesCount ?? null
      if (sort === 'salary') return e?.medianSalary ?? null
      if (sort === 'risk') return e?.unemploymentRisk ?? null
      return p.yearlyStats?.find((y) => y.completionRate != null)?.completionRate ?? null
    }
    const needle = query.trim().toLowerCase()
    return programs
      .filter((p) => (!needle || `${name(p)} ${p.university?.city ?? ''} ${p.unitName ?? ''}`.toLowerCase().includes(needle)))
      .filter((p) => !mode || p.mode === mode)
      .sort((a, b) => {
        const x = value(a)
        const y = value(b)
        if (x === null) return 1
        if (y === null) return -1
        const order = typeof x === 'string' ? x.localeCompare(String(y), 'pl') : x - (y as number)
        return desc ? -order : order
      })
  }, [programs, by, query, mode, sort, desc])

  const header = (key: SortKey, label: string, right = true) => (
    <th className={right ? 'text-right' : undefined}>
      <button
        type="button"
        onClick={() => {
          if (sort === key) setDesc(!desc)
          else {
            setSort(key)
            setDesc(key !== 'name' && key !== 'risk')
          }
        }}
        className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-navy-800"
        aria-sort={sort === key ? (desc ? 'descending' : 'ascending') : 'none'}
      >
        {label}
        {sort === key && (desc ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />)}
      </button>
    </th>
  )

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Filtruj programy"
          placeholder={by === 'field' ? 'Filtruj kierunki…' : 'Filtruj uczelnie lub miasta…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input max-w-sm"
        />
        <select aria-label="Tryb" value={mode} onChange={(e) => setMode(e.target.value)} className="select w-auto">
          <option value="">Oba tryby</option>
          <option value="STATIONARY">Stacjonarne</option>
          <option value="EXTRAMURAL">Niestacjonarne</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <Empty>Brak programów dla tych filtrów.</Empty>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="table-retro">
            <thead>
              <tr>
                {header('name', by === 'field' ? 'Kierunek' : 'Uczelnia', false)}
                <th>Tryb</th>
                {header('graduates', 'Absolwenci')}
                {header('salary', 'Mediana')}
                {header('risk', 'Bezrobocie')}
                {header('completion', 'Ukończenie')}
                <th className="sr-only">Porównaj</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((p) => {
                const e = p.employmentStats?.[0]
                const completion = p.yearlyStats?.find((y) => y.completionRate != null)?.completionRate
                const isOpen = open === p.id
                return (
                  <Fragment key={p.id}>
                    <tr className="cursor-pointer" onClick={() => setOpen(isOpen ? null : p.id)}>
                      <td>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          className="text-left font-semibold text-navy-800 hover:text-tomato-600"
                        >
                          {by === 'field' ? p.fieldOfStudy?.name : p.university?.name}
                        </button>
                        <div className="text-xs text-steel-600">
                          {by === 'field'
                            ? LEVEL_LABELS[p.fieldOfStudy?.level ?? '']
                            : p.university?.city}
                          {p.unitName && ` · ${p.unitName}`}
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-steel-600">{MODE_LABELS[p.mode] ?? p.mode}</td>
                      <td className="text-right">{num(e?.graduatesCount)}</td>
                      <td className="whitespace-nowrap text-right font-semibold">{pln(e?.medianSalary)}</td>
                      <td className="text-right">{pct(e?.unemploymentRisk)}</td>
                      <td className="text-right">{pct(completion, 0)}</td>
                      <td className="text-right">
                        <CompareToggle programId={p.id} small />
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="hover:bg-transparent">
                        <td colSpan={7} className="bg-cream-100/70 px-4 py-6">
                          <ProgramDetail programId={p.id} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-steel-600">
        <span>
          Absolwenci i mediana: najnowszy rocznik programu w ELA. Ukończenie: dyplom najpóźniej dwa lata po
          terminie. Kliknij wiersz, aby zobaczyć szczegóły.
        </span>
        {rows.length > limit && (
          <button type="button" className="btn-secondary px-4 py-1.5 text-xs" onClick={() => setLimit(limit + PAGE * 4)}>
            Pokaż więcej ({rows.length - limit})
          </button>
        )}
      </div>
    </div>
  )
}
