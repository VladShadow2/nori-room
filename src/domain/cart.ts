import type { CartLine, MenuItem } from '../data/types.ts'

export const MAX_QUANTITY = 20

export function setLineQuantity(lines: readonly CartLine[], id: string, quantity: number): CartLine[] {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return lines.filter((line) => line.id !== id)
  }
  const nextQuantity = Math.min(MAX_QUANTITY, quantity)
  const exists = lines.some((line) => line.id === id)
  if (!exists) return [...lines, { id, quantity: nextQuantity }]
  return lines.map((line) => (line.id === id ? { id, quantity: nextQuantity } : line))
}

export function cartCount(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0)
}

export function cartTotal(lines: readonly CartLine[], catalog: readonly MenuItem[]): number {
  const prices = new Map(catalog.filter((item) => item.available).map((item) => [item.id, item.priceKopiykas]))
  return lines.reduce((sum, line) => sum + (prices.get(line.id) ?? 0) * line.quantity, 0)
}

export function readCart(raw: string | null, catalog: readonly MenuItem[]): { lines: CartLine[]; dropped: boolean } {
  if (!raw) return { lines: [], dropped: false }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { lines: [], dropped: false }
  }

  if (!parsed || typeof parsed !== 'object' || !('lines' in parsed) || !Array.isArray(parsed.lines)) {
    return { lines: [], dropped: false }
  }

  const available = new Map(catalog.filter((item) => item.available).map((item) => [item.id, item]))
  const lines: CartLine[] = []
  const seen = new Set<string>()
  let skipped = 0

  for (const entry of parsed.lines) {
    if (!entry || typeof entry !== 'object') {
      skipped += 1
      continue
    }
    const id = 'id' in entry ? entry.id : undefined
    const quantity = 'quantity' in entry ? entry.quantity : undefined
    const validId = typeof id === 'string' && available.has(id) && !seen.has(id)
    const validQty = typeof quantity === 'number' && Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY
    if (!validId || !validQty) {
      skipped += 1
      continue
    }
    seen.add(id)
    lines.push({ id, quantity })
  }

  return { lines, dropped: skipped > 0 }
}

export function loadCart(
  storage: Storage | null,
  key: string,
  catalog: readonly MenuItem[],
): { lines: CartLine[]; dropped: boolean } {
  if (!storage) return { lines: [], dropped: false }
  try {
    return readCart(storage.getItem(key), catalog)
  } catch {
    return { lines: [], dropped: false }
  }
}

export function getBrowserStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const probe = '__nori_room_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    return null
  }
}

export function saveCart(storage: Storage | null, key: string, lines: readonly CartLine[]): void {
  if (!storage) return
  try {
    const payload = {
      lines: lines.map((line) => ({ id: line.id, quantity: line.quantity })),
    }
    storage.setItem(key, JSON.stringify(payload))
  } catch {
    // Сховище недоступне — кошик лишається в пам’яті вкладки.
  }
}

export type PricedLine = {
  id: string
  name: string
  quantity: number
  unitPriceKopiykas: number
  lineTotalKopiykas: number
}

export function priceLines(
  lines: readonly CartLine[],
  catalog: readonly MenuItem[],
): { ok: true; lines: PricedLine[]; totalKopiykas: number } | { ok: false; message: string } {
  if (lines.length === 0) return { ok: false, message: 'Додайте страви з меню.' }

  const byId = new Map(catalog.map((item) => [item.id, item]))
  const priced: PricedLine[] = []

  for (const line of lines) {
    const item = byId.get(line.id)
    if (!item) return { ok: false, message: 'У кошику є позиція, якої немає в меню.' }
    if (!item.available) return { ok: false, message: `«${item.name}» тимчасово недоступно. Приберіть позицію з кошика.` }
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_QUANTITY) {
      return { ok: false, message: 'Перевірте кількість у кошику.' }
    }
    priced.push({
      id: item.id,
      name: item.name,
      quantity: line.quantity,
      unitPriceKopiykas: item.priceKopiykas,
      lineTotalKopiykas: item.priceKopiykas * line.quantity,
    })
  }

  const totalKopiykas = priced.reduce((sum, line) => sum + line.lineTotalKopiykas, 0)
  return { ok: true, lines: priced, totalKopiykas }
}
