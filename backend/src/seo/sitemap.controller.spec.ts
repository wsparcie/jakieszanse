import { SitemapController } from './sitemap.controller'

describe('SitemapController', () => {
  const prisma: any = {
    fieldOfStudy: { findMany: jest.fn() },
    university: { findMany: jest.fn() },
  }
  const config: any = { get: jest.fn() }

  beforeEach(() => {
    jest.resetAllMocks()
    config.get.mockReturnValue('https://jakieszanse.pl')
  })

  it('lists static pages plus every field and university', async () => {
    prisma.fieldOfStudy.findMany.mockResolvedValue([{ slug: 'informatyka-i-stopien' }])
    prisma.university.findMany.mockResolvedValue([{ slug: 'uw' }])
    const controller = new SitemapController(prisma, config)

    const xml = await controller.sitemap()
    expect(xml).toContain('<urlset')
    expect(xml).toContain('<loc>https://jakieszanse.pl/</loc>')
    expect(xml).toContain('<loc>https://jakieszanse.pl/kierunki</loc>')
    expect(xml).toContain('<loc>https://jakieszanse.pl/kierunki/informatyka-i-stopien</loc>')
    expect(xml).toContain('<loc>https://jakieszanse.pl/uczelnie/uw</loc>')
  })

  it('caches the result so the database is queried once', async () => {
    prisma.fieldOfStudy.findMany.mockResolvedValue([])
    prisma.university.findMany.mockResolvedValue([])
    const controller = new SitemapController(prisma, config)
    await controller.sitemap()
    await controller.sitemap()
    expect(prisma.fieldOfStudy.findMany).toHaveBeenCalledTimes(1)
  })
})
