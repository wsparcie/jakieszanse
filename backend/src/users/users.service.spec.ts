import { UsersService } from './users.service'
import { MaturaLevel } from '@prisma/client'

describe('UsersService authorization', () => {
  const prisma: any = {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    savedUniversity: { upsert: jest.fn(), deleteMany: jest.fn() },
    savedField: { upsert: jest.fn(), deleteMany: jest.fn() },
    userMaturaScore: { upsert: jest.fn(), deleteMany: jest.fn() },
  }
  const service = new UsersService(prisma)

  beforeEach(() => {
    Object.values(prisma).forEach((repo: any) =>
      Object.values(repo).forEach((fn: any) => fn?.mockReset?.()),
    )
  })

  it('reads a profile only by the authenticated user id', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 7,
      savedUniversities: [],
      savedFields: [],
      maturaScores: [],
    })
    await service.findById(7)
    // No way to ask for someone else: the id is the caller's own, never a parameter.
    expect(prisma.user.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 7 } }))
  })

  it('scopes saved universities and fields to the owner', async () => {
    await service.saveUniversity(7, 10)
    expect(prisma.savedUniversity.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId_universityId: { userId: 7, universityId: 10 } } }),
    )

    await service.unsaveUniversity(7, 10)
    expect(prisma.savedUniversity.deleteMany).toHaveBeenCalledWith({
      where: { userId: 7, universityId: 10 },
    })

    await service.saveField(7, 4)
    expect(prisma.savedField.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId_fieldId: { userId: 7, fieldId: 4 } } }),
    )
  })

  it('keys matura scores by the owner and deletes only the owner’s row', async () => {
    await service.upsertMaturaScore(7, {
      subject: 'Matematyka',
      level: MaturaLevel.EXTENDED,
      score: 82,
      year: 2025,
    })
    expect(prisma.userMaturaScore.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_subject_level: {
            userId: 7,
            subject: 'Matematyka',
            level: MaturaLevel.EXTENDED,
          },
        },
      }),
    )

    // The id alone must never be enough to delete another user's score.
    await service.deleteMaturaScore(7, 99)
    expect(prisma.userMaturaScore.deleteMany).toHaveBeenCalledWith({
      where: { id: 99, userId: 7 },
    })
  })

  it('deletes an account only by its own id', async () => {
    prisma.user.delete.mockResolvedValue({})
    await service.deleteAccount(7)
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 7 } })
  })
})
