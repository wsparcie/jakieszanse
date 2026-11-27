import { UniversitiesService } from './universities.service'
import { NotFoundException } from '@nestjs/common'

describe('UniversitiesService', () => {
  const prisma: any = {
    university: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
  }
  const service = new UniversitiesService(prisma)

  beforeEach(() => {
    prisma.university.findMany.mockReset()
    prisma.university.findUnique.mockReset()
    prisma.university.count.mockReset()
  })

  it('lists active universities with programs using default pagination', async () => {
    prisma.university.findMany.mockResolvedValue([{ id: 1 }])
    prisma.university.count.mockResolvedValue(34)

    const result = await service.findAll({} as any)

    expect(prisma.university.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isActive: true, programs: { some: { isActive: true } } },
        skip: 0,
        take: 20,
        orderBy: [{ programs: { _count: 'desc' } }, { name: 'asc' }],
      }),
    )
    expect(prisma.university.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isActive: true, programs: { some: { isActive: true } } },
      }),
    )
    expect(result).toMatchObject({
      data: [{ id: 1 }],
      total: 34,
      page: 1,
      limit: 20,
      totalPages: 2,
    })
  })

  it('filters by search, city, voivodeship and type', async () => {
    prisma.university.findMany.mockResolvedValue([])
    prisma.university.count.mockResolvedValue(0)

    await service.findAll({
      search: 'war',
      city: 'Warszawa',
      voivodeship: 'mazowieckie',
      type: 'PUBLIC',
    } as any)

    const expectedWhere = {
      isActive: true,
      programs: { some: { isActive: true } },
      city: { contains: 'Warszawa', mode: 'insensitive' },
      voivodeship: 'mazowieckie',
      type: 'PUBLIC',
      OR: [
        { name: { contains: 'war', mode: 'insensitive' } },
        { shortName: { contains: 'war', mode: 'insensitive' } },
        { city: { contains: 'war', mode: 'insensitive' } },
      ],
    }

    expect(prisma.university.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expectedWhere }),
    )
  })

  it('paginates with page and limit', async () => {
    prisma.university.findMany.mockResolvedValue([])
    prisma.university.count.mockResolvedValue(100)

    const result = await service.findAll({ page: 3, limit: 10 } as any)

    expect(prisma.university.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 20, take: 10 }),
    )
    expect(result.totalPages).toBe(10)
  })

  it('throws NotFoundException when finding university by slug that does not exist', async () => {
    prisma.university.findUnique.mockResolvedValue(null)

    await expect(service.findBySlug('missing')).rejects.toThrow(NotFoundException)
  })
})
