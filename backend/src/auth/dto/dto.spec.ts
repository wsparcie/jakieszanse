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

describe('auth DTOs with implicit conversion (as in the global pipe)', () => {
  const run = (cls: any, body: object) => {
    const o = plainToInstance(cls, body, { enableImplicitConversion: true })
    return validateSync(o as object).length
  }
  const ok = { email: 'a@b.pl', password: 'secret123' }
  it('rejects object, array and number names', () => {
    expect(run(RegisterDto, { ...ok, name: { a: 1 } })).toBeGreaterThan(0)
    expect(run(RegisterDto, { ...ok, name: ['x'] })).toBeGreaterThan(0)
    expect(run(RegisterDto, { ...ok, name: 5 })).toBeGreaterThan(0)
  })
  it('rejects names outside the allowlist and accepts normal ones', () => {
    expect(run(RegisterDto, { ...ok, name: 'a;drop table' })).toBeGreaterThan(0)
    expect(run(RegisterDto, { ...ok, name: "Zażółć O'Neil-Smith Jr." })).toBe(0)
  })
  it('rejects non-string password and email', () => {
    expect(run(RegisterDto, { ...ok, password: { a: 1 } })).toBeGreaterThan(0)
    expect(run(LoginDto, { ...ok, password: ['secret123'] })).toBeGreaterThan(0)
    expect(run(LoginDto, { email: { a: 1 }, password: 'secret123' })).toBeGreaterThan(0)
  })
})
