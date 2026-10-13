import { ConflictException, UnauthorizedException } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'
import { AuthService } from './auth.service'

describe('AuthService', () => {
  const users: any = { findByEmail: jest.fn(), create: jest.fn() }
  const jwt: any = { sign: jest.fn().mockReturnValue('token') }
  const service = new AuthService(users, jwt)

  beforeEach(() => {
    users.findByEmail.mockReset()
    users.create.mockReset()
    jwt.sign.mockClear()
  })

  it('register rejects an existing email', async () => {
    users.findByEmail.mockResolvedValue({ id: 1 })
    await expect(
      service.register({ email: 'a@b.pl', password: 'secret123', name: 'A' } as any),
    ).rejects.toBeInstanceOf(ConflictException)
  })

  it('register hashes the password, signs a token and hides the hash', async () => {
    users.findByEmail.mockResolvedValue(null)
    users.create.mockImplementation(async (d) => ({ id: 7, role: 'USER', ...d }))
    const res = await service.register({
      email: 'a@b.pl',
      password: 'secret123',
      name: 'A',
    } as any)
    const created = users.create.mock.calls[0][0]
    expect(created.passwordHash).not.toBe('secret123')
    expect(await bcrypt.compare('secret123', created.passwordHash)).toBe(true)
    expect(jwt.sign).toHaveBeenCalledWith({ sub: 7, email: 'a@b.pl', role: 'USER' })
    expect(res.access_token).toBe('token')
    expect(res.user).not.toHaveProperty('passwordHash')
  })

  it('login fails for unknown user or wrong password', async () => {
    users.findByEmail.mockResolvedValue(null)
    await expect(
      service.login({ email: 'x@y.pl', password: 'p' } as any),
    ).rejects.toBeInstanceOf(UnauthorizedException)

    users.findByEmail.mockResolvedValue({
      id: 1,
      email: 'x@y.pl',
      role: 'USER',
      passwordHash: await bcrypt.hash('right', 4),
    })
    await expect(
      service.login({ email: 'x@y.pl', password: 'wrong' } as any),
    ).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('login succeeds with correct password', async () => {
    users.findByEmail.mockResolvedValue({
      id: 1,
      email: 'x@y.pl',
      role: 'USER',
      passwordHash: await bcrypt.hash('right', 4),
    })
    const res = await service.login({ email: 'x@y.pl', password: 'right' } as any)
    expect(res.access_token).toBe('token')
    expect(res.user).not.toHaveProperty('passwordHash')
  })
})
