import { hostname, parseFeed } from './rss'

describe('RSS parser', () => {
  it('reads RSS 2.0 items', () => {
    const xml = `<?xml version="1.0"?>
      <rss version="2.0"><channel>
        <item>
          <title>Nowy kierunek na PW</title>
          <link>https://example.edu.pl/news/1</link>
          <description>&lt;p&gt;Politechnika otwiera &lt;b&gt;nowy&lt;/b&gt; kierunek.&lt;/p&gt;</description>
          <pubDate>Fri, 27 Nov 2026 10:00:00 +0100</pubDate>
        </item>
        <item><title>Bez linku</title></item>
      </channel></rss>`
    const items = parseFeed(xml, 'https://www.example.edu.pl/rss')
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({
      title: 'Nowy kierunek na PW',
      url: 'https://example.edu.pl/news/1',
      source: 'example.edu.pl',
      summary: 'Politechnika otwiera nowy kierunek.',
    })
    expect(items[0].publishedAt?.getUTCFullYear()).toBe(2026)
  })

  it('reads Atom entries and picks the link href', () => {
    const xml = `<?xml version="1.0"?>
      <feed xmlns="http://www.w3.org/2005/Atom">
        <entry>
          <title>Rekrutacja 2027</title>
          <link href="https://nauka.gov.pl/aktualnosc/1"/>
          <summary>Rusza rekrutacja.</summary>
          <updated>2026-10-02T09:00:00Z</updated>
        </entry>
      </feed>`
    const items = parseFeed(xml, 'https://nauka.gov.pl/feed')
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({
      title: 'Rekrutacja 2027',
      url: 'https://nauka.gov.pl/aktualnosc/1',
      source: 'nauka.gov.pl',
      summary: 'Rusza rekrutacja.',
    })
  })

  it('rejects non-http links and truncates long summaries', () => {
    const long = 'x'.repeat(1000)
    const xml = `<rss><channel>
      <item><title>A</title><link>javascript:alert(1)</link><description>${long}</description></item>
      <item><title>B</title><link>https://e.pl/b</link><description>${long}</description></item>
    </channel></rss>`
    const items = parseFeed(xml, 'https://e.pl/rss')
    expect(items.map((i) => i.title)).toEqual(['B'])
    expect(items[0].summary.endsWith('…')).toBe(true)
    expect(items[0].summary.length).toBeLessThanOrEqual(600)
  })

  it('derives the source host without www', () => {
    expect(hostname('https://www.uj.edu.pl/feed')).toBe('uj.edu.pl')
    expect(hostname('not a url')).toBe('not a url')
  })
})
