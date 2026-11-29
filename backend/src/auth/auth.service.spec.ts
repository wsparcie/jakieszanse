import { UnauthorizedException, BadRequestException } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'
import { AuthService } from './auth.service'

describe('AuthService', () => {
  const users: any = {
    findByEmail: jest.fn(),
    create: jest.fn(),
    setVerificationToken: jest.fn(),
    findByVerificationToken: jest.fn(),
    markEmailVerified: jest.fn(),
    findByResetToken: jest.fn(),
    setPasswordResetToken: jest.fn(),
    updatePassword: jest.fn(),
    deleteAccount: jest.fn(),
  }
  const jwt: any = { sign: jest.fn().mockReturnValue('token') }
  const mail: any = { send: jest.fn().mockResolvedValue(undefined) }
  const config: any = { get: jest.fn().mockReturnValue('http://localhost:5173') }
  const service = new AuthService(users, jwt, mail, config)

  beforeEach(() => {
    Object.values(users).forEach((fn: any) => fn?.mockReset?.())
    jwt.sign.mockClear()
    mail.send.mockReset()
    mail.send.mockResolvedValue(undefined)
  })

  it('register gives the same answer for an existing address (no enumeration)', async () => {
    users.findByEmail.mockResolvedValue({ id: 1, emailVerifiedAt: new Date() })
    const res = await service.register({ email: 'a@b.pl', password: 'secret123', name: 'A' } as any)
    expect(users.create).not.toHaveBeenCalled()
    expect(res.message).toBe('if this address is new, a verification link was sent')
  })

  it('register hashes the password, sends a verification mail and returns no token', async () => {
    users.findByEmail.mockResolvedValue(null)
    users.create.mockImplementation(async (d) => ({ id: 7, role: 'USER', ...d }))
    users.setVerificationToken.mockResolvedValue({})
    const res = await service.register({
      email: 'a@b.pl',
      password: 'secret123',
      name: 'A',
    } as any)
    const created = users.create.mock.calls[0][0]
    expect(created.passwordHash).not.toBe('secret123')
    expect(await bcrypt.compare('secret123', created.passwordHash)).toBe(true)
    expect(users.setVerificationToken).toHaveBeenCalled()
    expect(mail.send).toHaveBeenCalledWith(expect.objectContaining({ to: 'a@b.pl' }))
    // Registration must not hand out a usable session before the e-mail is verified.
    expect((res as any).access_token).toBeUndefined()
    expect(res.message).toBe('if this address is new, a verification link was sent')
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
      emailVerifiedAt: new Date(),
      passwordHash: await bcrypt.hash('right', 4),
    })
    await expect(
      service.login({ email: 'x@y.pl', password: 'wrong' } as any),
    ).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('login gives the same answer for an unverified account and bad credentials', async () => {
    users.findByEmail.mockResolvedValue({
      id: 1,
      email: 'x@y.pl',
      role: 'USER',
      emailVerifiedAt: null,
      passwordHash: await bcrypt.hash('right', 4),
    })
    await expect(
      service.login({ email: 'x@y.pl', password: 'right' } as any),
    ).rejects.toMatchObject({ message: 'Invalid credentials' })

    users.findByEmail.mockResolvedValue(null)
    await expect(
      service.login({ email: 'nobody@y.pl', password: 'right' } as any),
    ).rejects.toMatchObject({ message: 'Invalid credentials' })
  })

  it('login still compares a password hash for unknown addresses', async () => {
    const compare = jest.spyOn(bcrypt, 'compare')
    users.findByEmail.mockResolvedValue(null)
    await expect(
      service.login({ email: 'nobody@y.pl', password: 'right' } as any),
    ).rejects.toBeInstanceOf(UnauthorizedException)
    expect(compare).toHaveBeenCalled()
    compare.mockRestore()
  })

  it('login succeeds with correct password once verified', async () => {
    users.findByEmail.mockResolvedValue({
      id: 1,
      email: 'x@y.pl',
      role: 'USER',
      emailVerifiedAt: new Date(),
      passwordHash: await bcrypt.hash('right', 4),
    })
    const res = await service.login({ email: 'x@y.pl', password: 'right' } as any)
    expect(res.access_token).toBe('token')
    expect(res.user).not.toHaveProperty('passwordHash')
  })

  it('verifyEmail signs a token and clears the verification hash', async () => {
    users.findByVerificationToken.mockResolvedValue(null)
    await expect(service.verifyEmail('bad')).rejects.toBeInstanceOf(BadRequestException)

    users.findByVerificationToken.mockResolvedValue({
      id: 3,
      email: 'a@b.pl',
      role: 'USER',
    })
    users.markEmailVerified.mockResolvedValue({ id: 3, email: 'a@b.pl', role: 'USER' })
    const res = await service.verifyEmail('good')
    expect(users.markEmailVerified).toHaveBeenCalledWith(3)
    expect(res.access_token).toBe('token')
  })

  it('forgotPassword is silent for unknown emails and sends a link for known ones', async () => {
    users.findByEmail.mockResolvedValue(null)
    await service.forgotPassword('nobody@x.pl')
    expect(mail.send).not.toHaveBeenCalled()

    users.findByEmail.mockResolvedValue({ id: 4, email: 'a@b.pl' })
    users.setPasswordResetToken.mockResolvedValue({})
    await service.forgotPassword('a@b.pl')
    expect(mail.send).toHaveBeenCalledWith(expect.objectContaining({ to: 'a@b.pl' }))
  })

  it('forgotPassword does not fail when the mail relay is down', async () => {
    users.findByEmail.mockResolvedValue({ id: 4, email: 'a@b.pl' })
    users.setPasswordResetToken.mockResolvedValue({})
    mail.send.mockRejectedValueOnce(new Error('relay unavailable'))
    // A 500 only for registered addresses would reveal which accounts exist.
    await expect(service.forgotPassword('a@b.pl')).resolves.toEqual({
      message: 'if the address is registered, a reset link was sent',
    })
  })

  it('register keeps the account and answers normally when the mail relay is down', async () => {
    users.findByEmail.mockResolvedValue(null)
    users.create.mockImplementation(async (d) => ({ id: 8, role: 'USER', ...d }))
    users.setVerificationToken.mockResolvedValue({})
    mail.send.mockRejectedValueOnce(new Error('relay unavailable'))
    await expect(
      service.register({ email: 'A@B.pl', password: 'secret123', name: 'A' } as any),
    ).resolves.toEqual({ message: 'if this address is new, a verification link was sent' })
    expect(users.deleteAccount).not.toHaveBeenCalled()
    expect(users.create).toHaveBeenCalledWith(expect.objectContaining({ email: 'a@b.pl' }))
  })

  it('resetPassword rejects an expired or unknown token', async () => {
    users.findByResetToken.mockResolvedValue(null)
    await expect(service.resetPassword('bad', 'newpass123')).rejects.toBeInstanceOf(
      BadRequestException,
    )

    users.findByResetToken.mockResolvedValue({
      id: 4,
      passwordResetExpires: new Date(Date.now() - 1000),
    })
    await expect(service.resetPassword('expired', 'newpass123')).rejects.toBeInstanceOf(
      BadRequestException,
    )
  })
})
