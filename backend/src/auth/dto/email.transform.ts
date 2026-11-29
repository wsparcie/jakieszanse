import { Transform } from 'class-transformer'

/** Trims and lower-cases the address so lookups are case-insensitive. */
export const NormalizeEmail = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))

/** Trims and strips anything that looks like an HTML tag or angle bracket. */
export const SanitizeText = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim() : value,
  )
