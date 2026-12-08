export function formatMoney(kopiykas: number): string {
  const sign = kopiykas < 0 ? '-' : ''
  const absolute = Math.abs(kopiykas)
  const hryvnias = Math.floor(absolute / 100)
  const fraction = absolute % 100
  const grouped = new Intl.NumberFormat('uk-UA').format(hryvnias)
  if (fraction === 0) return `${sign}${grouped} грн`
  return `${sign}${grouped},${String(fraction).padStart(2, '0')} грн`
}
