import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  addCalendarDays,
  formatDisplayDate,
  keepTimeIfValid,
  kyivCalendarDate,
  kyivMinutesOfDay,
  kyivWallTimeToDate,
  listSlots,
  scheduleFromHours,
} from './time.ts'

const schedule = scheduleFromHours({
  open: '11:00',
  close: '21:00',
  prepMinutes: 30,
  slotMinutes: 15,
})

describe('час Києва', () => {
  it('зберігає зимовий і літній час', () => {
    for (const [date, clock] of [
      ['2026-01-15', '11:00'],
      ['2026-07-15', '21:00'],
      ['2026-12-08', '19:45'],
    ] as const) {
      const instant = kyivWallTimeToDate(date, clock)
      assert.equal(kyivCalendarDate(instant), date)
      assert.equal(kyivMinutesOfDay(instant), Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3)))
    }

    const winter = kyivWallTimeToDate('2026-01-15', '12:00')
    const summer = kyivWallTimeToDate('2026-07-15', '12:00')
    assert.notEqual(winter.getUTCHours(), summer.getUTCHours())
  })

  it('додає календарний день через межу місяця', () => {
    assert.equal(addCalendarDays('2026-12-31', 1), '2027-01-01')
    assert.match(formatDisplayDate('2026-12-08'), /8 грудня 2026/)
  })

  it('показує лише слоти в графіку з запасом на приготування', () => {
    const afternoon = kyivWallTimeToDate('2026-12-08', '14:07')
    const afternoonSlots = listSlots('2026-12-08', afternoon, schedule)
    assert.equal(afternoonSlots[0], '14:45')
    assert.equal(afternoonSlots.at(-1), '21:00')
    assert.equal(
      afternoonSlots.every((slot) => slot.endsWith('00') || slot.endsWith('15') || slot.endsWith('30') || slot.endsWith('45')),
      true,
    )

    const morning = kyivWallTimeToDate('2026-12-08', '10:00')
    assert.equal(listSlots('2026-12-08', morning, schedule)[0], '11:00')

    const exact = kyivWallTimeToDate('2026-12-08', '10:45')
    assert.equal(listSlots('2026-12-08', exact, schedule)[0], '11:15')

    const lastCall = kyivWallTimeToDate('2026-12-08', '20:30')
    assert.deepEqual(listSlots('2026-12-08', lastCall, schedule), ['21:00'])
  })

  it('після закриття залишає слоти лише на завтра', () => {
    const closed = kyivWallTimeToDate('2026-12-08', '20:40')
    assert.deepEqual(listSlots('2026-12-08', closed, schedule), [])
    const tomorrow = listSlots('2026-12-09', closed, schedule)
    assert.equal(tomorrow[0], '11:00')
    assert.equal(tomorrow.at(-1), '21:00')
    assert.equal(tomorrow.length, 41)
    assert.deepEqual(listSlots('2026-12-10', closed, schedule), [])
  })

  it('скидає час, якого немає серед слотів', () => {
    assert.equal(keepTimeIfValid('18:30', ['18:30', '18:45']), '18:30')
    assert.equal(keepTimeIfValid('12:00', ['18:30']), '')
  })
})
