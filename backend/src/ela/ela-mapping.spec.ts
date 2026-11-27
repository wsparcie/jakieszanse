import { parseCsvLine, readCsv } from './csv'
import {
  change,
  cohortFromRow,
  count,
  employmentFromRow,
  fieldSlug,
  num,
  programFromRow,
  salary,
  share,
  slugify,
  uniqueSlug,
  universityType,
} from './ela-mapping'
import { Readable } from 'stream'

describe('ELA CSV', () => {
  it('splits quoted, semicolon separated values', () => {
    expect(parseCsvLine('"a";"b;c";"say ""hi""";;"5,5"')).toEqual(['a', 'b;c', 'say "hi"', '', '5,5'])
  })

  it('reads rows keyed by the header, also across a quoted line break', async () => {
    const input = Readable.from(['﻿"A";"B"\n', '"1";"two\nlines"\n', '"3";"4"\n'])
    const rows = []
    for await (const row of readCsv(input)) rows.push(row)
    expect(rows).toEqual([
      { A: '1', B: 'two\nlines' },
      { A: '3', B: '4' },
    ])
  })
})

describe('ELA mapping', () => {
  it('parses decimal commas and per cent shares', () => {
    expect(num('5803,67')).toBe(5803.67)
    expect(num('')).toBeNull()
    expect(num('n/a')).toBeNull()
    expect(share('41,3')).toBe(0.413)
    expect(share('0,4')).toBe(0.004)
  })

  it('builds stable slugs without Polish diacritics', () => {
    expect(slugify('Zarządzanie i inżynieria produkcji')).toBe('zarzadzanie-i-inzynieria-produkcji')
    expect(fieldSlug('Informatyka', 'MASTER')).toBe('informatyka-ii-stopien')
    const taken = new Set(['pw'])
    expect(uniqueSlug('pw', taken)).toBe('pw-2')
    expect(uniqueSlug('pw', taken)).toBe('pw-3')
  })

  it('reads a programme from either file', () => {
    const graduates = {
      P_KIERUNEK_ID: '9014',
      P_UCZELNIA: '3845',
      P_NAZWA_UCZELNI: 'Politechnika Warszawska',
      P_UCZELNIA_SKROT: 'PW',
      P_POZIOM: '2',
      P_FORMA: 'S',
      P_KIERUNEK_NAZWA: ' Informatyka ',
      P_NAZWA_JEDN: 'Wydział Elektryczny',
      P_PROFIL: 'O',
      P_N_SEMESTR: '3',
      P_WOJ: '14',
    }
    expect(programFromRow(graduates)).toMatchObject({
      elaId: 9014,
      universityElaId: 3845,
      name: 'Informatyka',
      level: 'MASTER',
      mode: 'STATIONARY',
      unitName: 'Wydział Elektryczny',
      semesters: 3,
      voivodeshipCode: 14,
    })
    const students = {
      ...graduates,
      P_UCZELNIA: undefined,
      P_N_SEMESTR: undefined,
      P_UCZELNIA_ID: '3845',
      P_NSEMESTR: '7',
    }
    expect(programFromRow(students)).toMatchObject({ universityElaId: 3845, semesters: 7 })
    expect(programFromRow({ ...graduates, P_POZIOM: 'X' })).toBeNull()
  })

  it('maps graduates outcomes and stops the yearly series at the first gap', () => {
    const stats = employmentFromRow({
      P_ROKDYP: '2019',
      P_N: '46',
      P_PROC_MIES_BEZR: '2,5',
      P_WWB: '0,4',
      P_CZAS_PRACA: '1,07',
      P_CZY_PRACA_P1: '100',
      P_ME_ZAR: '6657,43',
      P_ME_ZAR_P1: '5000',
      P_ME_ZAR_P2: '6000',
      P_ME_ZAR_P3: '',
      P_ME_ZAR_P4: '9000',
      P_WWZ: '1,51',
    })
    expect(stats).toMatchObject({
      year: 2019,
      graduatesCount: 46,
      unemploymentRisk: 0.025,
      relativeUnemploymentIndex: 0.4,
      workingInFirstYearPct: 1,
      medianSalary: 6657.43,
      medianSalaryFirstYear: 5000,
      medianSalaryByYear: [5000, 6000],
      relativeWageIndex: 1.51,
    })
  })

  it('maps student cohorts', () => {
    expect(
      cohortFromRow({ P_ROK_OD: '2018', P_N: '120', P_PROC_DROPOUT: '25', P_TERM_DYP: '60', P_TERMP2_DYP: '71,5' }),
    ).toMatchObject({ year: 2018, enrolledCount: 120, dropoutRate: 0.25, onTimeRate: 0.6, completionRate: 0.715 })
  })

  it('tells university types apart', () => {
    expect(universityType('Uczelnia publiczna', 'Minister Nauki')).toBe('PUBLIC')
    expect(universityType('Uczelnia niepubliczna', 'Minister Nauki')).toBe('PRIVATE')
    expect(universityType('Uczelnia kościelna', '')).toBe('CHURCH')
    expect(universityType('Uczelnia publiczna', 'Minister Obrony Narodowej')).toBe('MILITARY')
  })

  it('computes year-on-year changes', () => {
    expect(change(5500, 5000, true)).toBe(0.1)
    expect(change(0.03, 0.05, false)).toBe(-0.02)
    expect(change(null, 5000, true)).toBeNull()
  })

  it('rejects impossible values instead of storing them', () => {
    expect(share('150')).toBeNull() // 150 % is not a share
    expect(share('-2')).toBeNull()
    expect(count('-5')).toBeNull() // negative people
    expect(salary('-100')).toBeNull()
    expect(salary('999999999')).toBeNull()
    // Impossibly large shares or counts become "no data", the rest still parse.
    expect(employmentFromRow({ P_ROKDYP: '2020', P_N: '-3', P_ME_ZAR: '-1', P_PROC_MIES_BEZR: '999' })).toMatchObject({
      year: 2020,
      graduatesCount: null,
      medianSalary: null,
      unemploymentRisk: null,
    })
    expect(cohortFromRow({ P_ROK_OD: '2019', P_N: '-2', P_PROC_DROPOUT: '120' })).toMatchObject({
      enrolledCount: null,
      dropoutRate: null,
    })
  })
})
