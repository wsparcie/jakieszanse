import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common'

export const MAX_INT32 = 2_147_483_647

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
