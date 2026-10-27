/*
 * RAD-on (https://radon.nauka.gov.pl) publishes the POL-on register of institutions as open
 * data. Its institution "id" is the same number as ELA's P_UCZELNIA, so it fills in what
 * ELA's files lack: city, address, website and the kind of institution.
 */

const RADON_URL = 'https://radon.nauka.gov.pl/opendata/polon/institutions'

export interface RadonInstitution {
  id: number
  name: string
  city: string
  voivodeship: string
  website: string | null
  address: string | null
  phone: string | null
  email: string | null
  kind: string
  supervisor: string
}

export async function fetchRadonInstitutions(
  log: (message: string) => void = console.log,
): Promise<Map<number, RadonInstitution>> {
  const institutions = new Map<number, RadonInstitution>()
  let token: string | null = null

  // Pages of 100; the response carries the token of the next page.
  for (let page = 0; page < 100; page++) {
    const url = new URL(RADON_URL)
    url.searchParams.set('resultNumbers', '100')
    if (token) url.searchParams.set('token', token)

    const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
    if (!response.ok) throw new Error(`RAD-on answered HTTP ${response.status}`)
    const body = (await response.json()) as {
      results?: any[]
      pagination?: { token?: string }
    }

    for (const r of body.results ?? []) {
      const id = Number(r.id)
      if (!Number.isInteger(id)) continue
      institutions.set(id, {
        id,
        name: String(r.name ?? ''),
        city: String(r.city ?? ''),
        voivodeship: String(r.voivodeship ?? ''),
        website: normaliseWebsite(r.www),
        address: [r.street, r.bNumber].filter(Boolean).join(' ') || null,
        phone: r.phone ? String(r.phone) : null,
        email: r.eMail ? String(r.eMail) : null,
        kind: String(r.iKindName ?? ''),
        supervisor: String(r.supervisingInstitutionName ?? ''),
      })
    }

    const next = body.pagination?.token
    if (!next || next === token || !body.results?.length) break
    token = next
  }

  log(`RAD-on: ${institutions.size} institutions`)
  return institutions
}

function normaliseWebsite(value: unknown): string | null {
  if (!value) return null
  const text = String(value).trim()
  if (!text) return null
  return /^https?:\/\//i.test(text) ? text : `https://${text}`
}
