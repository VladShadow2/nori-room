import type { OrderSnapshot } from '../data/types.ts'
import { formatMoney } from './money.ts'
import { formatDisplayDate } from './time.ts'

/** Текст для команди. Не надсилається нікуди — лише локальний зразок. */
export function formatTeamMessage(order: OrderSnapshot, brandName: string): string {
  const dishes = order.lines
    .map((line) => `• ${line.name} × ${line.quantity} — ${formatMoney(line.lineTotalKopiykas)}`)
    .join('\n')

  const rows = [
    `${brandName} — нова заявка`,
    `Номер: ${order.number}`,
    `Самовивіз: ${formatDisplayDate(order.pickupDate)}, бажаний час ${order.pickupTime}`,
    'Склад:',
    dishes,
    `Сума: ${formatMoney(order.totalKopiykas)}`,
    `Ім’я: ${order.customerName}`,
    `Телефон: ${order.phone}`,
  ]

  if (order.comment.trim()) rows.push(`Коментар: ${order.comment.trim()}`)
  return rows.join('\n')
}
