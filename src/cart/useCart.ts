import { useContext } from 'react'
import { CartContext, type CartContextValue } from './cart-context.ts'

export function useCart(): CartContextValue {
  const value = useContext(CartContext)
  if (!value) throw new Error('Кошик доступний лише всередині CartProvider')
  return value
}
