import 'reflect-metadata'
import { plainToInstance } from 'class-transformer'
import { validateSync } from 'class-validator'
import { RegisterDto } from './register.dto'
import { LoginDto } from './login.dto'

const check = (cls: any, body: object) => {
  const o = plainToInstance(cls, body)
  return { o, errors: validateSync(o as object) }
}

describe('auth DTOs', () => {
  it('lowercases email and strips HTML from name', () => {
    const { o, errors } = check(RegisterDto, { email: ' A@B.pl ', password: 'secret123', name: '<b>Ann</b>' })
    expect(errors).toHaveLength(0)
    expect((o as any).email).toBe('a@b.pl')
    expect((o as any).name).toBe('Ann')
  })
  it('rejects weak or non-string input', () => {
    expect(check(RegisterDto, { email: 'a@b.pl', password: '12345678' }).errors.length).toBeGreaterThan(0)
    expect(check(RegisterDto, { email: 'a@b.pl', password: 'secret123', name: { x: 1 } }).errors.length).toBeGreaterThan(0)
    expect(check(LoginDto, { email: 'a@b.pl', password: 'x' }).errors.length).toBeGreaterThan(0)
  })
})
