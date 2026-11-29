import { BadRequestException } from '@nestjs/common'
import { ParseInt32Pipe } from './parse-int32.pipe'

describe('ParseInt32Pipe', () => {
  const pipe = new ParseInt32Pipe()

  it('accepts positive values that fit an integer column', () => {
    expect(pipe.transform('1')).toBe(1)
    expect(pipe.transform('2147483647')).toBe(2147483647)
  })

  it('rejects values that would overflow the column', () => {
    expect(() => pipe.transform('2147483648')).toThrow(BadRequestException)
    expect(() => pipe.transform('99999999999999')).toThrow(BadRequestException)
  })

  it('rejects non-integers and non-positive values', () => {
    for (const value of ['abc', '1.5', '0', '-1', '']) {
      expect(() => pipe.transform(value)).toThrow(BadRequestException)
    }
  })
})
