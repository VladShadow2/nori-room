export type MenuCategory =
  | 'sets'
  | 'signature'
  | 'baked'
  | 'dragons'
  | 'philadelphia'
  | 'california'
  | 'bonito'
  | 'cucumber'
  | 'vegetarian'
  | 'maki'
  | 'nigiri'
  | 'mochi'
  | 'salads'
  | 'drinks'

export type MenuItem = {
  id: string
  name: string
  categories: readonly MenuCategory[]
  composition: string
  portion: string
  priceKopiykas: number
  image: string | null
  imageAlt: string
  available: boolean
}

export type CartLine = {
  id: string
  quantity: number
}

export type Schedule = {
  timezone: 'Europe/Kyiv'
  openMinutes: number
  closeMinutes: number
  prepMinutes: number
  slotMinutes: number
}

export type OrderLine = {
  id: string
  name: string
  quantity: number
  unitPriceKopiykas: number
  lineTotalKopiykas: number
}

export type OrderSnapshot = {
  number: string
  createdAt: string
  lines: OrderLine[]
  totalKopiykas: number
  pickupDate: string
  pickupTime: string
  customerName: string
  phone: string
  comment: string
}

export type CheckoutField = 'name' | 'phone' | 'date' | 'time' | 'comment' | 'cart'

export type FieldErrors = Partial<Record<CheckoutField, string>>

export const CHECKOUT_FIELDS = ['name', 'phone', 'date', 'time', 'comment', 'cart'] as const

export function firstErrorField(errors: FieldErrors): CheckoutField | null {
  for (const field of CHECKOUT_FIELDS) {
    if (errors[field]) return field
  }
  return null
}
