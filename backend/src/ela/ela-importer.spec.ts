import { StudyLevel, StudyMode } from '@prisma/client'
import { ElaProgram } from './ela-mapping'
import { addYear, remember } from './ela-importer'

const program = (overrides: Partial<ElaProgram> = {}): ElaProgram => ({
  elaId: 1,
  universityElaId: 10,
  universityName: 'Politechnika',
  universityShortName: 'PW',
  name: 'Informatyka',
  level: StudyLevel.BACHELOR,
  mode: StudyMode.STATIONARY,
  profile: 'O',
  unitName: null,
  domain: null,
  semesters: 7,
  specialization: null,
  voivodeshipCode: 14,
  ...overrides,
})

describe('ElaImporter helpers (data quality)', () => {
  it('addYear inserts a year once and collapses duplicates, keeping the larger group', () => {
    const target = new Map<string, { year: number; n: number }[]>()
    expect(addYear(target, 'k', { year: 2020, n: 10 }, (s) => s.n)).toBe(0)
    // Same year again: it is a duplicate (1) and the larger group wins.
    expect(addYear(target, 'k', { year: 2020, n: 5 }, (s) => s.n)).toBe(1)
    expect(addYear(target, 'k', { year: 2020, n: 50 }, (s) => s.n)).toBe(1)
    expect(target.get('k')).toEqual([{ year: 2020, n: 50 }])
  })

  it('remember takes details from the newest row and fills gaps from older rows', () => {
    const programs = new Map<string, ElaProgram>()
    const latestYear = new Map<string, number>()

    // 2020 row has the faculty name; the 2021 row lacks it.
    const key = remember(programs, latestYear, program({ unitName: 'Wydział Elektryczny' }), 2020)
    remember(programs, latestYear, program({ unitName: null, semesters: 3 }), 2021)

    const merged = programs.get(key)!
    // From the newer row:
    expect(merged.semesters).toBe(3)
    // Filled from the older row because the new one was empty:
    expect(merged.unitName).toBe('Wydział Elektryczny')
    expect(latestYear.get(key)).toBe(2021)
  })

  it('remember keys programmes by ELA id and mode', () => {
    const programs = new Map<string, ElaProgram>()
    const latestYear = new Map<string, number>()
    const a = remember(programs, latestYear, program({ elaId: 1, mode: StudyMode.STATIONARY }), 2020)
    const b = remember(programs, latestYear, program({ elaId: 1, mode: StudyMode.EXTRAMURAL }), 2020)
    expect(a).not.toBe(b)
    expect(programs.size).toBe(2)
  })
})
