const ALLOWED = /^[+\d\s().-]+$/

/** Повертає +380XXXXXXXXX або null, якщо номер не український у дозволеному форматі. */
export function normalizeUaPhone(input: string): string | null {
  const trimmed = input.trim().replace(/[\u00a0\u202f]/g, ' ')
  if (!trimmed || !ALLOWED.test(trimmed)) return null

  const compact = trimmed.replace(/[\s().-]/g, '')
  if (compact.startsWith('+')) {
    const digits = compact.slice(1)
    if (/^380\d{9}$/.test(digits)) return `+${digits}`
    return null
  }

  if (/^0\d{9}$/.test(compact)) return `+38${compact}`
  if (/^380\d{9}$/.test(compact)) return `+${compact}`
  return null
}
