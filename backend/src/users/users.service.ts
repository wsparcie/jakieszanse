import { Injectable, NotFoundException } from '@nestjs/common'
import { MaturaLevel } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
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
    // Never expose the password hash or the (hashed) verification/reset tokens.
    const {
      passwordHash,
      emailVerificationToken,
      passwordResetToken,
      passwordResetExpires,
      ...rest
    } = user
    return rest
  }

  async create(data: { email: string; passwordHash: string; name?: string }) {
    return this.prisma.user.create({ data: { ...data, email: data.email.trim().toLowerCase() } })
  }

  async findByVerificationToken(hash: string) {
    return this.prisma.user.findUnique({ where: { emailVerificationToken: hash } })
  }

  async findByResetToken(hash: string) {
    return this.prisma.user.findUnique({ where: { passwordResetToken: hash } })
  }

  async setVerificationToken(userId: number, hash: string) {
    return this.prisma.user.update({ where: { id: userId }, data: { emailVerificationToken: hash } })
  }

  async markEmailVerified(userId: number) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { emailVerifiedAt: new Date(), emailVerificationToken: null },
    })
  }

  async setPasswordResetToken(userId: number, hash: string, expires: Date) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { passwordResetToken: hash, passwordResetExpires: expires },
    })
  }

  async updatePassword(userId: number, passwordHash: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash, passwordResetToken: null, passwordResetExpires: null },
    })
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

  /** Removes the account; saved items and matura scores cascade. */
  async deleteAccount(userId: number) {
    await this.prisma.user.delete({ where: { id: userId } })
    return { deleted: true }
  }
}
