const DASH = '—'

const missing = (v: number | null | undefined): v is null | undefined =>
  v === null || v === undefined || Number.isNaN(v)

export function pln(v: number | null | undefined) {
  return missing(v) ? DASH : `${Math.round(v).toLocaleString('pl-PL')} zł`
}

export function plnShort(v: number | null | undefined) {
  if (missing(v)) return DASH
  if (Math.abs(v) < 1000) return `${num(v)} zł`
  return `${num(v / 1000, Math.abs(v) < 10000 ? 1 : 0)} tys.`
}

export function num(v: number | null | undefined, digits = 0) {
  return missing(v)
    ? DASH
    : v.toLocaleString('pl-PL', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function pct(v: number | null | undefined, digits = 1) {
  return missing(v) ? DASH : `${num(v * 100, digits)}%`
}

export function months(v: number | null | undefined) {
  return missing(v) ? DASH : `${num(v, 1)} mies.`
}

export function change(v: number | null | undefined) {
  if (missing(v)) return null
  return `${v > 0 ? '+' : v < 0 ? '−' : '±'}${num(Math.abs(v) * 100, 1)}%`
}

export function pointsChange(v: number | null | undefined) {
  if (missing(v)) return null
  return `${v > 0 ? '+' : v < 0 ? '−' : '±'}${num(Math.abs(v) * 100, 1)} pp`
}

export function date(v: string | null | undefined, options?: Intl.DateTimeFormatOptions) {
  if (!v) return DASH
  return new Date(v).toLocaleDateString('pl-PL', options ?? { day: 'numeric', month: 'long', year: 'numeric' })
}

export const LEVEL_LABELS: Record<string, string> = {
  BACHELOR: 'I stopień',
  MASTER: 'II stopień',
  UNIFIED: 'Jednolite magisterskie',
  PHD: 'Doktoranckie',
  POSTGRADUATE: 'Podyplomowe',
}

export const MODE_LABELS: Record<string, string> = {
  STATIONARY: 'Stacjonarne',
  EXTRAMURAL: 'Niestacjonarne',
  EVENING: 'Wieczorowe',
  ONLINE: 'Online',
}

export const TYPE_LABELS: Record<string, string> = {
  PUBLIC: 'Publiczna',
  PRIVATE: 'Niepubliczna',
  CHURCH: 'Kościelna',
  MILITARY: 'Wojskowa',
}

export const PROFILE_LABELS: Record<string, string> = {
  O: 'Ogólnoakademicki',
  P: 'Praktyczny',
}

export function plural(n: number, one: string, few: string, many: string) {
  if (n === 1) return one
  const tens = n % 100
  const units = n % 10
  return units >= 2 && units <= 4 && (tens < 12 || tens > 14) ? few : many
}
