import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import type { MenuItem } from '../data/types.ts'
import { priceLines } from './cart.ts'
import { createLocalOrderSubmission, type OrderDraft } from './submission.ts'
import { kyivCalendarDate, kyivWallTimeToDate, listSlots, scheduleFromHours } from './time.ts'

const schedule = scheduleFromHours({
  open: '11:00',
  close: '21:00',
  prepMinutes: 30,
  slotMinutes: 15,
})

const roll: MenuItem = {
  id: 'roll',
  name: 'Філадельфія',
  categories: ['philadelphia'],
  composition: 'Лосось',
  portion: '8 шматочків',
  priceKopiykas: 15000,
  image: '/images/roll.webp',
  imageAlt: 'Рол',
  available: true,
}

const paused: MenuItem = { ...roll, id: 'paused', name: 'Сет «Хосомакі»', available: false, priceKopiykas: 9000 }
const noon = kyivWallTimeToDate('2026-12-08', '12:00')
let calls = 0
const originalFetch = globalThis.fetch

function draft(overrides: Partial<OrderDraft> = {}): OrderDraft {
  const date = kyivCalendarDate(noon)
  return {
    lines: [{ id: 'roll', quantity: 2 }],
    name: '  Олена  ',
    phone: '067 123 45 67',
    date,
    time: listSlots(date, noon, schedule)[0] ?? '',
    comment: '  без імбиру  ',
    ...overrides,
  }
}

describe('локальне подання заявки', () => {
  afterEach(() => {
    calls = 0
    globalThis.fetch = originalFetch
  })

  it('створює знімок з актуальних цін і не викликає мережу', async () => {
    globalThis.fetch = (async () => {
      calls += 1
      throw new Error('network')
    }) as typeof fetch

    const port = createLocalOrderSubmission({
      catalog: [roll, paused],
      schedule,
      orderPrefix: 'NR',
      now: () => noon,
    })

    const result = await port.submit(draft())
    assert.equal(calls, 0)
    assert.equal(result.ok, true)
    if (!result.ok) return

    assert.match(result.order.number, /^NR-20261208-[A-Z2-9]{4}$/)
    assert.equal(result.order.phone, '+380671234567')
    assert.equal(result.order.customerName, 'Олена')
    assert.equal(result.order.comment, 'без імбиру')
    assert.equal(result.order.totalKopiykas, 30000)
    assert.equal(result.order.lines[0]?.unitPriceKopiykas, 15000)
    assert.equal(result.order.lines[0]?.lineTotalKopiykas, 30000)
    assert.equal(result.order.lines[0]?.quantity, 2)
    const repriced = priceLines(result.order.lines, [roll])
    assert.equal(repriced.ok && repriced.totalKopiykas, 30000)
  })

  it('не створює заявку для недоступної позиції, поганого номера і простроченого слота', async () => {
    const port = createLocalOrderSubmission({
      catalog: [roll, paused],
      schedule,
      orderPrefix: 'NR',
      now: () => noon,
    })

    const unavailable = await port.submit(draft({ lines: [{ id: 'paused', quantity: 1 }] }))
    assert.equal(unavailable.ok, false)
    if (!unavailable.ok) assert.ok(unavailable.message.includes('Хосомакі'))

    const badPhone = await port.submit(draft({ phone: '123' }))
    assert.equal(badPhone.ok, false)
    if (!badPhone.ok) assert.ok(badPhone.errors.phone)

    const closed = kyivWallTimeToDate('2026-12-08', '20:50')
    const latePort = createLocalOrderSubmission({
      catalog: [roll],
      schedule,
      orderPrefix: 'NR',
      now: () => closed,
    })
    const late = await latePort.submit(draft({ date: '2026-12-08', time: '21:00', comment: '' }))
    assert.equal(late.ok, false)
    if (!late.ok) assert.match(late.errors.time ?? '', /недоступн/)
  })

  it('блокує повторне подання, поки перше триває', async () => {
    const port = createLocalOrderSubmission({
      catalog: [roll],
      schedule,
      orderPrefix: 'NR',
      now: () => noon,
      delayMs: 40,
    })
    const first = port.submit(draft({ comment: '' }))
    const second = await port.submit(draft({ comment: '' }))
    assert.equal(second.ok, false)
    if (!second.ok) assert.match(second.message, /вже оформлюємо/)
    const created = await first
    assert.equal(created.ok, true)
  })

  it('відхиляє занадто довгий коментар', async () => {
    const port = createLocalOrderSubmission({
      catalog: [roll],
      schedule,
      orderPrefix: 'NR',
      now: () => noon,
    })
    const result = await port.submit(draft({ comment: 'а'.repeat(251) }))
    assert.equal(result.ok, false)
    if (!result.ok) assert.ok(result.errors.comment)
  })
})
