import { Transform } from 'class-transformer'

export const NormalizeEmail = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))

export const SanitizeText = () =>
  Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim() : value,
  )
