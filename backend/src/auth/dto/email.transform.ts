import { Transform } from 'class-transformer'

// The global ValidationPipe uses enableImplicitConversion, which turns an object into the
// string "[object Object]" before @IsString runs. Read the raw request value instead so that
// non-string input stays non-string and is rejected.
const raw = (obj: Record<string, unknown>, key: string, fallback: unknown) =>
  obj && key in obj ? obj[key] : fallback

/** Passes the original value through untouched, so @IsString rejects objects and numbers. */
export const StrictString = () => Transform(({ obj, key, value }) => raw(obj, key, value))

/** Trims and lower-cases the address so lookups are case-insensitive. */
export const NormalizeEmail = () =>
  Transform(({ obj, key, value }) => {
    const v = raw(obj, key, value)
    return typeof v === 'string' ? v.trim().toLowerCase() : v
  })

/** Trims and strips anything that looks like an HTML tag or angle bracket. */
export const SanitizeText = () =>
  Transform(({ obj, key, value }) => {
    const v = raw(obj, key, value)
    return typeof v === 'string' ? v.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim() : v
  })
