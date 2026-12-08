export function publicUrl(path: string): string {
  let base = '/'
  try {
    const value = import.meta.env.BASE_URL
    if (typeof value === 'string' && value.length > 0) base = value
  } catch {
    base = '/'
  }
  return `${base}${path.replace(/^\//, '')}`
}
