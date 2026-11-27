import { load } from 'cheerio'

/*
 * Minimal RSS 2.0 / Atom reader for the news importer. It extracts the fields we store:
 * title, canonical link, a plain-text summary, the source host and the publication date.
 * Pure and dependency-light (cheerio, already used for HTML), so it is easy to unit test.
 */

export interface ParsedNewsItem {
  title: string
  url: string
  summary: string
  source: string
  publishedAt: Date | null
}

const MAX_SUMMARY = 600

export function parseFeed(xml: string, feedUrl: string): ParsedNewsItem[] {
  const $ = load(xml, { xmlMode: true })
  const source = hostname(feedUrl)
  const items: ParsedNewsItem[] = []

  // RSS 2.0: <rss><channel><item>…
  $('item').each((_, el) => {
    const node = $(el)
    const title = clean(node.find('title').first().text())
    const url = httpUrl(clean(node.find('link').first().text()) || clean(node.find('guid').first().text()))
    const summary = plainText(node.find('description').first().text())
    const publishedAt = parseDate(node.find('pubDate').first().text()) ?? parseDate(node.find('updated').first().text())
    pushItem(items, { title, url, summary, source, publishedAt })
  })

  // Atom: <feed><entry><link href=…>
  $('entry').each((_, el) => {
    const node = $(el)
    const title = clean(node.find('title').first().text())
    const url = httpUrl(node.find('link').first().attr('href') ?? clean(node.find('link').first().text()))
    const summary = plainText(node.find('summary').first().text() || node.find('content').first().text())
    const publishedAt =
      parseDate(node.find('published').first().text()) ?? parseDate(node.find('updated').first().text())
    pushItem(items, { title, url, summary, source, publishedAt })
  })

  return items
}

function pushItem(items: ParsedNewsItem[], item: ParsedNewsItem) {
  if (!item.title || !item.url) return
  items.push(item)
}

/** "https://www.nauka.gov.pl/rss" -> "nauka.gov.pl" */
export function hostname(feedUrl: string): string {
  try {
    return new URL(feedUrl).hostname.replace(/^www\./, '')
  } catch {
    return feedUrl
  }
}

function clean(value: string): string {
  return (value ?? '').replace(/[\s\u00a0]+/g, ' ').trim()
}

/** Strip HTML from a description and trim it to something readable in a list. */
function plainText(html: string): string {
  const text = clean(load(html ?? '')('body').text())
  return text.length > MAX_SUMMARY ? `${text.slice(0, MAX_SUMMARY - 1).trimEnd()}…` : text
}

function httpUrl(value: string): string {
  const text = (value ?? '').trim()
  if (!/^https?:\/\//i.test(text)) return ''
  try {
    return new URL(text).toString()
  } catch {
    return ''
  }
}

function parseDate(value: string): Date | null {
  const text = (value ?? '').trim()
  if (!text) return null
  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? null : date
}
