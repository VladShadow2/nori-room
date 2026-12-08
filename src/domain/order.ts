import type { FieldErrors, Schedule } from '../data/types.ts'
import { normalizeUaPhone } from './phone.ts'
import { isDemoDate, kyivCalendarDate, listSlots } from './time.ts'

const NAME_LIMIT = 60
const COMMENT_LIMIT = 250

export type CheckoutInput = {
  name: string
  phone: string
  date: string
  time: string
  comment: string
}

export function validateCheckout(input: CheckoutInput, now: Date, schedule: Schedule): FieldErrors {
  const errors: FieldErrors = {}
  const name = input.name.trim()
  const comment = input.comment.trim()

  if (!name) errors.name = 'Вкажіть ім’я.'
  else if (name.length > NAME_LIMIT) errors.name = 'Ім’я має бути до 60 символів.'

  if (!input.phone.trim()) errors.phone = 'Вкажіть номер телефону.'
  else if (!normalizeUaPhone(input.phone)) {
    errors.phone = 'Введіть номер у форматі 0XXXXXXXXX або +380XXXXXXXXX.'
  }

  if (!input.date || !isDemoDate(input.date, now)) errors.date = 'Оберіть дату самовивозу.'

  if (!input.time) errors.time = 'Оберіть бажаний час.'
  else if (!errors.date && !listSlots(input.date, now, schedule).includes(input.time)) {
    errors.time = 'Цей час уже недоступний. Оберіть інший слот.'
  }

  if (comment.length > COMMENT_LIMIT) errors.comment = 'Коментар має бути до 250 символів.'

  return errors
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0
}

export function createOrderNumber(prefix: string, now: Date, suffix = randomSuffix()): string {
  const date = kyivCalendarDate(now).replaceAll('-', '')
  return `${prefix}-${date}-${suffix}`
}

function randomSuffix(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(4)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

export const DEMO_ORDER_STATUS = 'Очікує підтвердження'

export function trimmedCheckout(input: CheckoutInput): { name: string; phone: string; comment: string } {
  return {
    name: input.name.trim(),
    phone: normalizeUaPhone(input.phone) ?? '',
    comment: input.comment.trim(),
  }
}

