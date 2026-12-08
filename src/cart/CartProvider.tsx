import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { brand } from '../data/brand.ts'
import { findMenuItem, menu } from '../data/menu.ts'
import { cartCount, cartTotal, getBrowserStorage, loadCart, MAX_QUANTITY, saveCart, setLineQuantity } from '../domain/cart.ts'
import { formatMoney } from '../domain/money.ts'
import type { CartLine } from '../data/types.ts'
import { CartContext, type CartContextValue } from './cart-context.ts'

function summary(lines: readonly CartLine[], lead: string): string {
  const count = cartCount(lines)
  if (count === 0) return `${lead} Кошик порожній.`
  return `${lead} У кошику ${count} шт на ${formatMoney(cartTotal(lines, menu))}.`
}

export function CartProvider({ children }: { children: ReactNode }) {
  const restoredRef = useRef<ReturnType<typeof loadCart> | null>(null)
  if (restoredRef.current === null) {
    restoredRef.current = loadCart(getBrowserStorage(), brand.cartStorageKey, menu)
  }

  const [lines, setLines] = useState<CartLine[]>(restoredRef.current.lines)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (restoredRef.current?.dropped) {
      setAnnouncement('Деякі збережені позиції прибрано, бо їх немає в меню або вони недоступні.')
    }
  }, [])

  useEffect(() => {
    saveCart(getBrowserStorage(), brand.cartStorageKey, lines)
  }, [lines])

  const value = useMemo<CartContextValue>(() => {
    const add = (id: string) => {
      const item = findMenuItem(id)
      if (!item?.available) return
      const current = lines.find((line) => line.id === id)
      if (current && current.quantity >= MAX_QUANTITY) {
        setAnnouncement(`${item.name}: максимум ${MAX_QUANTITY} порцій.`)
        return
      }
      const next = setLineQuantity(lines, id, (current?.quantity ?? 0) + 1)
      setLines(next)
      setAnnouncement(summary(next, `Додано: ${item.name}.`))
    }

    const setQuantity = (id: string, quantity: number) => {
      const item = findMenuItem(id)
      if (!item) return
      if (!item.available && quantity > 0) return
      const next = setLineQuantity(lines, id, quantity)
      setLines(next)
      const lead = quantity < 1 ? `Прибрано: ${item.name}.` : `Кількість «${item.name}»: ${Math.min(MAX_QUANTITY, quantity)}.`
      setAnnouncement(summary(next, lead))
    }

    return {
      lines,
      count: cartCount(lines),
      totalKopiykas: cartTotal(lines, menu),
      add,
      setQuantity,
      clear: () => setLines([]),
      quantityOf: (id: string) => lines.find((line) => line.id === id)?.quantity ?? 0,
    }
  }, [lines])

  return (
    <CartContext.Provider value={value}>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      {children}
    </CartContext.Provider>
  )
}
