import { Transform } from 'class-transformer'

const raw = (obj: Record<string, unknown>, key: string, fallback: unknown) =>
  obj && key in obj ? obj[key] : fallback

export const StrictString = () => Transform(({ obj, key, value }) => raw(obj, key, value))

export const NormalizeEmail = () =>
  Transform(({ obj, key, value }) => {
    const v = raw(obj, key, value)
    return typeof v === 'string' ? v.trim().toLowerCase() : v
  })

export const SanitizeText = () =>
  Transform(({ obj, key, value }) => {
    const v = raw(obj, key, value)
    return typeof v === 'string' ? v.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim() : v
  })
