import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { OrderSnapshot } from '../data/types.ts'
import { formatMoney } from './money.ts'
import { formatTeamMessage } from './telegram.ts'

const order: OrderSnapshot = {
  number: 'NR-20261208-AB12',
  createdAt: '2026-12-08T10:00:00.000Z',
  lines: [
    {
      id: 'set-kioto',
      name: 'Сет «Кіото»',
      quantity: 1,
      unitPriceKopiykas: 89900,
      lineTotalKopiykas: 89900,
    },
    {
      id: 'roll-filadelfiia',
      name: 'Філадельфія',
      quantity: 2,
      unitPriceKopiykas: 32900,
      lineTotalKopiykas: 65800,
    },
  ],
  totalKopiykas: 155700,
  pickupDate: '2026-12-08',
  pickupTime: '18:30',
  customerName: 'Олена',
  phone: '+380671234567',
  comment: '',
}

describe('formatTeamMessage', () => {
  it('збирає текст зі знімка заявки', () => {
    const text = formatTeamMessage(order, 'NORI ROOM')
    assert.ok(text.includes('NORI ROOM — нова заявка'))
    assert.ok(text.includes('Номер: NR-20261208-AB12'))
    assert.ok(text.includes('Самовивіз: 8 грудня 2026 р., бажаний час 18:30'))
    assert.ok(text.includes('Сет «Кіото» × 1'))
    assert.ok(text.includes('Філадельфія × 2'))
    assert.ok(text.includes(formatMoney(89900)))
    assert.ok(text.includes(`Сума: ${formatMoney(155700)}`))
    assert.ok(text.includes('Ім’я: Олена'))
    assert.ok(text.includes('Телефон: +380671234567'))
    assert.equal(text.includes('Коментар:'), false)
  })

  it('додає коментар лише коли він є', () => {
    const text = formatTeamMessage({ ...order, comment: 'без васабі' }, 'NORI ROOM')
    assert.ok(text.includes('Коментар: без васабі'))
  })
})
