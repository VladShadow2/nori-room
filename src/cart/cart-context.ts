import { createContext } from 'react'
import type { CartLine } from '../data/types.ts'

export type CartContextValue = {
  lines: readonly CartLine[]
  count: number
  totalKopiykas: number
  add: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  clear: () => void
  quantityOf: (id: string) => number
}

export const CartContext = createContext<CartContextValue | null>(null)
