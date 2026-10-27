import { Injectable, NotFoundException } from '@nestjs/common'
import { MaturaLevel } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } })
  }

  async findById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        savedUniversities: {
          include: {
            university: {
              select: { id: true, name: true, slug: true, city: true },
            },
          },
        },
        savedFields: {
          include: {
            field: {
              select: { id: true, name: true, slug: true, level: true },
            },
          },
        },
        maturaScores: true,
      },
    })
    if (!user) throw new NotFoundException('User not found')
    const { passwordHash, ...rest } = user
    return rest
  }

  async create(data: { email: string; passwordHash: string; name?: string }) {
    return this.prisma.user.create({ data })
  }

  async saveUniversity(userId: number, universityId: number) {
    return this.prisma.savedUniversity.upsert({
      where: { userId_universityId: { userId, universityId } },
      update: {},
      create: { userId, universityId },
    })
  }

  async unsaveUniversity(userId: number, universityId: number) {
    return this.prisma.savedUniversity.deleteMany({
      where: { userId, universityId },
    })
  }

  async saveField(userId: number, fieldId: number) {
    return this.prisma.savedField.upsert({
      where: { userId_fieldId: { userId, fieldId } },
      update: {},
      create: { userId, fieldId },
    })
  }

  async unsaveField(userId: number, fieldId: number) {
    return this.prisma.savedField.deleteMany({ where: { userId, fieldId } })
  }

  async upsertMaturaScore(
    userId: number,
    data: { subject: string; level: MaturaLevel; score: number; year: number },
  ) {
    return this.prisma.userMaturaScore.upsert({
      where: {
        userId_subject_level: {
          userId,
          subject: data.subject,
          level: data.level,
        },
      },
      update: { score: data.score, year: data.year },
      create: { userId, ...data },
    })
  }

  /** Only the owner's own row: the id alone must not let anyone delete other users' scores. */
  async deleteMaturaScore(userId: number, id: number) {
    return this.prisma.userMaturaScore.deleteMany({ where: { id, userId } })
  }
}
