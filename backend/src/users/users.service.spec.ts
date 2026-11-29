import { UsersService } from './users.service'
import { MaturaLevel } from '@prisma/client'
import { NotFoundException } from '@nestjs/common'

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
    aiUsage: { deleteMany: jest.fn() },
    $transaction: jest.fn(),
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
    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 7 } }),
    )
  })

  it('throws NotFoundException when findById cannot find the user', async () => {
    prisma.user.findUnique.mockResolvedValue(null)
    await expect(service.findById(99)).rejects.toThrow(NotFoundException)
  })

  it('strips passwordHash and sensitive tokens from findById result', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 7,
      email: 'user@example.com',
      passwordHash: 'hashed-secret',
      emailVerificationToken: 'verification-hash',
      passwordResetToken: 'reset-hash',
      passwordResetExpires: new Date(),
      savedUniversities: [],
      savedFields: [],
      maturaScores: [],
    })

    const result = await service.findById(7)

    expect(result).not.toHaveProperty('passwordHash')
    expect(result).not.toHaveProperty('emailVerificationToken')
    expect(result).not.toHaveProperty('passwordResetToken')
    expect(result).not.toHaveProperty('passwordResetExpires')
    expect(result.email).toBe('user@example.com')
  })

  it('saves a university with the compound owner key and is idempotent', async () => {
    await service.saveUniversity(7, 10)
    expect(prisma.savedUniversity.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_universityId: { userId: 7, universityId: 10 } },
        update: {},
        create: { userId: 7, universityId: 10 },
      }),
    )

    await service.saveUniversity(7, 10)
    expect(prisma.savedUniversity.upsert).toHaveBeenCalledTimes(2)
  })

  it('saves a field with the compound owner key and is idempotent', async () => {
    await service.saveField(7, 4)
    expect(prisma.savedField.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_fieldId: { userId: 7, fieldId: 4 } },
        update: {},
        create: { userId: 7, fieldId: 4 },
      }),
    )

    await service.saveField(7, 4)
    expect(prisma.savedField.upsert).toHaveBeenCalledTimes(2)
  })

  it('scopes unsaveUniversity to the owner', async () => {
    await service.unsaveUniversity(7, 10)
    expect(prisma.savedUniversity.deleteMany).toHaveBeenCalledWith({
      where: { userId: 7, universityId: 10 },
    })
  })

  it('scopes unsaveField to the owner', async () => {
    await service.unsaveField(7, 4)
    expect(prisma.savedField.deleteMany).toHaveBeenCalledWith({
      where: { userId: 7, fieldId: 4 },
    })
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

    await service.deleteMaturaScore(7, 99)
    expect(prisma.userMaturaScore.deleteMany).toHaveBeenCalledWith({
      where: { id: 99, userId: 7 },
    })
  })

  it('upserts matura score using the userId_subject_level key and updates score/year', async () => {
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
        update: { score: 82, year: 2025 },
        create: {
          userId: 7,
          subject: 'Matematyka',
          level: MaturaLevel.EXTENDED,
          score: 82,
          year: 2025,
        },
      }),
    )
  })

  it('deletes an account only by its own id', async () => {
    prisma.user.delete.mockReturnValue('user-delete')
    prisma.aiUsage.deleteMany.mockReturnValue('usage-delete')
    prisma.$transaction.mockResolvedValue([])
    await service.deleteAccount(7)
    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 7 } })
    expect(prisma.aiUsage.deleteMany).toHaveBeenCalledWith({ where: { userId: 7 } })
    expect(prisma.$transaction).toHaveBeenCalledWith(['usage-delete', 'user-delete'])
  })
})
