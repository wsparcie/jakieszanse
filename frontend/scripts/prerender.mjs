import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const dist = resolve('dist')
const base = (process.env.PRERENDER_BASE_URL || 'https://jakieszanse.pl').replace(/\/+$/, '')
const template = readFileSync(resolve(dist, 'index.html'), 'utf8')

const routes = [
  {
    path: '',
    title: 'JakieSzanse – kierunki studiów z danymi ELA i kalkulatorem maturalnym',
    description:
      'Wybierz kierunek studiów: zarobki i zatrudnienie absolwentów, ukończenie studiów, uczelnie i kalkulator maturalny.',
  },
  {
    path: 'kierunki',
    title: 'Kierunki studiów – zarobki i zatrudnienie | JakieSzanse',
    description: 'Kierunki studiów w Polsce z danymi ELA: zarobki, bezrobocie i ukończenie studiów.',
  },
  {
    path: 'uczelnie',
    title: 'Uczelnie w Polsce – kierunki i statystyki | JakieSzanse',
    description: 'Lista uczelni z kierunkami, zarobkami i zatrudnieniem absolwentów według ELA.',
  },
  {
    path: 'statystyki',
    title: 'Statystyki kierunków i uczelni | JakieSzanse',
    description: 'Tabela i rankingi kierunków studiów: zarobki, bezrobocie, ukończenie studiów według ELA.',
  },
  {
    path: 'matura',
    title: 'Matura – wyniki, centyle i kalkulator szans | JakieSzanse',
    description: 'Wyniki matur, centyle i kalkulator szans na dostanie się na studia.',
  },
  {
    path: 'doradca',
    title: 'Doradca AI – wybór kierunku | JakieSzanse',
    description: 'Zapytaj doradcę AI o kierunki, uczelnie i rekrutację. Odpowiedzi oparte na danych ELA.',
  },
  {
    path: 'metodologia',
    title: 'Metodologia – skąd biorą się dane | JakieSzanse',
    description: 'Jak liczymy zarobki, bezrobocie i szansę ukończenia studiów oraz czego te liczby nie oznaczają.',
  },
  {
    path: 'prywatnosc',
    title: 'Polityka prywatności | JakieSzanse',
    description: 'Jakie dane zbieramy, po co i jakie masz prawa.',
  },
  {
    path: 'regulamin',
    title: 'Regulamin | JakieSzanse',
    description: 'Zasady korzystania z serwisu jakieszanse.pl.',
  },
  {
    path: 'zastrzezenia',
    title: 'Zastrzeżenia | JakieSzanse',
    description: 'Statystyki i odpowiedzi AI są informacyjne, nie stanowią porady rekrutacyjnej.',
  },
  {
    path: 'cookies',
    title: 'Pliki cookie | JakieSzanse',
    description: 'Używamy tylko niezbędnych plików cookie; bez reklam i śledzenia.',
  },
]

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function withHead(route) {
  const url = `${base}/${route.path ? `${route.path}/` : ''}`
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace(/<meta\s+property="og:title"[^>]*>/, '')
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, '')

  const head = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
  ].join('\n    ')
  return html.replace('</head>', `    ${head}\n  </head>`)
}

let count = 0
for (const route of routes) {
  const html = withHead(route)
  if (!route.path) {
    writeFileSync(resolve(dist, 'index.html'), html)
  } else {
    const dir = resolve(dist, route.path)
    mkdirSync(dir, { recursive: true })
    writeFileSync(resolve(dir, 'index.html'), html)
  }
  count++
}
console.log(`prerendered ${count} static routes into dist/`)
