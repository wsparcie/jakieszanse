import { Controller, Get, Header } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../prisma/prisma.service'
import { TtlCache } from '../common/ttl-cache'

// Pages that always exist, in a stable order.
const STATIC_PATHS = ['', 'kierunki', 'uczelnie', 'statystyki', 'matura', 'doradca', 'metodologia']

/**
 * A sitemap for crawlers: static pages plus every field and university page. Dynamic content
 * comes from the database and is cached because it changes about once a year.
 */
@Controller('sitemap.xml')
export class SitemapController {
  private readonly cache = new TtlCache(10 * 60 * 1000)

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  @Header('Content-Type', 'application/xml; charset=utf-8')
  async sitemap(): Promise<string> {
    return this.cache.wrap('sitemap', async () => {
      const base = (this.config.get<string>('FRONTEND_URL') || 'https://jakieszanse.pl').replace(/\/+$/, '')
      const [fields, universities] = await Promise.all([
        this.prisma.fieldOfStudy.findMany({
          where: { isActive: true, programs: { some: { isActive: true } } },
          select: { slug: true },
          orderBy: { slug: 'asc' },
        }),
        this.prisma.university.findMany({
          where: { isActive: true, programs: { some: { isActive: true } } },
          select: { slug: true },
          orderBy: { slug: 'asc' },
        }),
      ])

      const urls = [
        ...STATIC_PATHS.map((path) => `${base}/${path}`.replace(/\/$/, '/')),
        ...fields.map((f) => `${base}/kierunki/${f.slug}`),
        ...universities.map((u) => `${base}/uczelnie/${u.slug}`),
      ]

      const entries = urls
        .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
        .join('\n')
      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
    })
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
