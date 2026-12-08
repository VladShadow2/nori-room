import { firstErrorField, type CartLine, type FieldErrors, type MenuItem, type OrderSnapshot, type Schedule } from '../data/types.ts'
import { priceLines } from './cart.ts'
import { createOrderNumber, hasErrors, trimmedCheckout, validateCheckout, type CheckoutInput } from './order.ts'
import { listSlots } from './time.ts'

export type OrderDraft = CheckoutInput & {
  lines: CartLine[]
}

export type SubmissionResult =
  | { ok: true; order: OrderSnapshot }
  | { ok: false; message: string; errors: FieldErrors }

/**
 * Порт подання заявки. Демо-реалізація працює локально.
 * У клієнтській версії замініть її на виклик серверного API.
 */
export type OrderSubmission = {
  submit(draft: OrderDraft): Promise<SubmissionResult>
}

export function createLocalOrderSubmission(deps: {
  catalog: readonly MenuItem[]
  schedule: Schedule
  orderPrefix: string
  now?: () => Date
  delayMs?: number
}): OrderSubmission {
  const now = deps.now ?? (() => new Date())
  const delayMs = deps.delayMs ?? 0
  let pending = false

  return {
    async submit(draft) {
      if (pending) {
        return { ok: false, message: 'Заявку вже оформлюємо.', errors: {} }
      }
      pending = true
      try {
        const clock = now()
        const errors = validateCheckout(draft, clock, deps.schedule)
        const priced = priceLines(draft.lines, deps.catalog)
        if (!priced.ok) errors.cart = priced.message

        if (hasErrors(errors)) {
          const field = firstErrorField(errors)
          return { ok: false, message: (field && errors[field]) || 'Перевірте поля форми.', errors }
        }

        if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs))

        const fresh = now()
        const slots = listSlots(draft.date, fresh, deps.schedule)
        if (!slots.includes(draft.time)) {
          return {
            ok: false,
            message: 'Цей час уже недоступний. Оберіть інший слот.',
            errors: { time: 'Цей час уже недоступний. Оберіть інший слот.' },
          }
        }

        const confirmed = priceLines(draft.lines, deps.catalog)
        if (!confirmed.ok) {
          return { ok: false, message: confirmed.message, errors: { cart: confirmed.message } }
        }

        const contact = trimmedCheckout(draft)
        const order: OrderSnapshot = {
          number: createOrderNumber(deps.orderPrefix, fresh),
          createdAt: fresh.toISOString(),
          lines: confirmed.lines,
          totalKopiykas: confirmed.totalKopiykas,
          pickupDate: draft.date,
          pickupTime: draft.time,
          customerName: contact.name,
          phone: contact.phone,
          comment: contact.comment,
        }

        return { ok: true, order }
      } finally {
        pending = false
      }
    },
  }
}
