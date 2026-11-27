import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron } from '@nestjs/schedule'
import { PrismaService } from '../prisma/prisma.service'
import { parseFeed } from './rss'

/**
 * Imports real news from RSS/Atom feeds configured in NEWS_FEEDS (comma-separated URLs).
 * Off by default: set NEWS_AUTO_IMPORT=true to run after start and daily. When at least one
 * real item is imported, the sample news (no sourceUrl) is retired so stale samples stop
 * showing. Manual run: `node dist/news/import.cli.js`.
 */
@Injectable()
export class NewsImportService implements OnApplicationBootstrap {
  private readonly logger = new Logger(NewsImportService.name)
  private running = false

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private get feeds(): string[] {
    return (this.config.get<string>('NEWS_FEEDS') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^https?:\/\//i.test(s))
  }

  private get enabled() {
    return this.config.get<string>('NEWS_AUTO_IMPORT') === 'true' && this.feeds.length > 0
  }

  async onApplicationBootstrap() {
    if (!this.enabled) return
    // Background: startup should not wait on external feeds.
    void this.importNow()
  }

  @Cron('0 5 * * *') // daily at 05:00
  async scheduledImport() {
    if (this.enabled) await this.importNow()
  }

  async importNow() {
    if (this.running) return null
    const feeds = this.feeds
    if (feeds.length === 0) {
      this.logger.log('No NEWS_FEEDS configured; news import skipped')
      return null
    }

    this.running = true
    try {
      let created = 0
      let updated = 0
      let failed = 0
      for (const feed of feeds) {
        try {
          const xml = await fetchText(feed)
          for (const item of parseFeed(xml, feed)) {
            const data = {
              title: item.title,
              content: item.summary || item.title,
              source: item.source,
              sourceUrl: item.url,
              publishedAt: item.publishedAt ?? new Date(),
              isActive: true,
            }
            const existing = await this.prisma.news.findUnique({
              where: { sourceUrl: item.url },
              select: { id: true },
            })
            if (existing) {
              await this.prisma.news.update({ where: { id: existing.id }, data })
              updated++
            } else {
              await this.prisma.news.create({ data })
              created++
            }
          }
        } catch (error) {
          failed++
          this.logger.warn(`News feed failed (${feed}): ${(error as Error).message}`)
        }
      }

      // With real news present, hide the sample rows (they have no sourceUrl).
      const retiredSamples =
        created + updated > 0
          ? (
              await this.prisma.news.updateMany({
                where: { sourceUrl: null, isActive: true },
                data: { isActive: false },
              })
            ).count
          : 0

      const summary = { created, updated, failed, retiredSamples }
      this.logger.log(`News import done: ${JSON.stringify(summary)}`)
      return summary
    } catch (error) {
      this.logger.error(`News import failed: ${(error as Error).message}`)
      return null
    } finally {
      this.running = false
    }
  }
}

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 30_000)
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'jakieszanse-news-importer/1.0' },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const buffer = await response.arrayBuffer()
    if (buffer.byteLength > 2 * 1024 * 1024) throw new Error('feed larger than 2 MB')
    return new TextDecoder('utf-8').decode(buffer)
  } finally {
    clearTimeout(timer)
  }
}
