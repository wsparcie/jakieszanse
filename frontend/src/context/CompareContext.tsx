import { createContext, useCallback, useContext, useEffect, useState } from 'react'

/** Programmes picked for the comparison table (tabela porównawcza), at most four. */
export const COMPARE_LIMIT = 4
const STORAGE_KEY = 'compare-programs'

interface CompareContextValue {
  ids: number[]
  has: (id: number) => boolean
  toggle: (id: number) => void
  clear: () => void
  full: boolean
}

const CompareContext = createContext<CompareContextValue | null>(null)

function load(): number[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter(Number.isInteger).slice(0, COMPARE_LIMIT) : []
  } catch {
    return []
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
    } catch {
      // Private mode or blocked storage: the selection just does not survive a reload.
    }
  }, [ids])

  const toggle = useCallback(
    (id: number) =>
      setIds((current) =>
        current.includes(id)
          ? current.filter((x) => x !== id)
          : current.length < COMPARE_LIMIT
            ? [...current, id]
            : current,
      ),
    [],
  )

  return (
    <CompareContext.Provider
      value={{
        ids,
        has: (id) => ids.includes(id),
        toggle,
        clear: () => setIds([]),
        full: ids.length >= COMPARE_LIMIT,
      }}
    >
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider')
  return ctx
}
