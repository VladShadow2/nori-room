import type { Schedule } from '../data/types.ts'

const KYIV = 'Europe/Kyiv'

type ZonedParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

function readZonedParts(instant: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const bag: Record<string, string> = {}
  for (const part of formatter.formatToParts(instant)) {
    if (part.type !== 'literal') bag[part.type] = part.value
  }
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour) % 24,
    minute: Number(bag.minute),
    second: Number(bag.second),
  }
}

function zoneOffsetMs(utcMs: number): number {
  const parts = readZonedParts(new Date(utcMs), KYIV)
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second)
  return asUtc - utcMs
}

export function parseClock(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function formatClock(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function kyivCalendarDate(instant: Date): string {
  const parts = readZonedParts(instant, KYIV)
  const month = String(parts.month).padStart(2, '0')
  const day = String(parts.day).padStart(2, '0')
  return `${parts.year}-${month}-${day}`
}

export function kyivMinutesOfDay(instant: Date): number {
  const parts = readZonedParts(instant, KYIV)
  return parts.hour * 60 + parts.minute
}

export function kyivWallTimeToDate(isoDate: string, clock: string): Date {
  const minutes = parseClock(clock)
  if (minutes === null) throw new Error(`Некоректний час: ${clock}`)
  const [year, month, day] = isoDate.split('-').map(Number)
  const hour = Math.floor(minutes / 60)
  const minute = minutes % 60
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0)
  const offset = zoneOffsetMs(guess)
  let utc = guess - offset
  const corrected = zoneOffsetMs(utc)
  if (corrected !== offset) utc = guess - corrected
  return new Date(utc)
}

export function addCalendarDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + days, 12, 0, 0))
  return next.toISOString().slice(0, 10)
}

export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const noon = new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
  return new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: KYIV,
  }).format(noon)
}

export function scheduleFromHours(input: {
  open: string
  close: string
  prepMinutes: number
  slotMinutes: number
}): Schedule {
  const openMinutes = parseClock(input.open)
  const closeMinutes = parseClock(input.close)
  if (openMinutes === null || closeMinutes === null) {
    throw new Error('Графік має бути у форматі ГГ:ХХ')
  }
  return {
    timezone: 'Europe/Kyiv',
    openMinutes,
    closeMinutes,
    prepMinutes: input.prepMinutes,
    slotMinutes: input.slotMinutes,
  }
}

export function demoDates(now: Date): { today: string; tomorrow: string } {
  const today = kyivCalendarDate(now)
  return { today, tomorrow: addCalendarDays(today, 1) }
}

export function listSlots(isoDate: string, now: Date, schedule: Schedule): string[] {
  if (!isDemoDate(isoDate, now)) return []
  if (schedule.slotMinutes <= 0 || schedule.closeMinutes < schedule.openMinutes) return []

  const earliest = now.getTime() + schedule.prepMinutes * 60_000
  const slots: string[] = []
  for (let minutes = schedule.openMinutes; minutes <= schedule.closeMinutes; minutes += schedule.slotMinutes) {
    const slot = kyivWallTimeToDate(isoDate, formatClock(minutes))
    if (slot.getTime() >= earliest) slots.push(formatClock(minutes))
  }
  return slots
}

export function isDemoDate(isoDate: string, now: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false
  const { today, tomorrow } = demoDates(now)
  return isoDate === today || isoDate === tomorrow
}

export function keepTimeIfValid(time: string, slots: readonly string[]): string {
  return slots.includes(time) ? time : ''
}
