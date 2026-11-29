import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common'

/** PostgreSQL/Prisma integer columns are 32-bit signed; a larger value makes Prisma throw. */
export const MAX_INT32 = 2_147_483_647

/**
 * Route-parameter counterpart of ParseIntPipe that also rejects values above the range
 * of an integer column, so an oversized id returns 400 instead of an uncaught Prisma 500.
 */
@Injectable()
export class ParseInt32Pipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^\d+$/.test(value)) {
      throw new BadRequestException('Validation failed (integer expected)')
    }
    const parsed = Number(value)
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_INT32) {
      throw new BadRequestException('Validation failed (integer out of range)')
    }
    return parsed
  }
}
