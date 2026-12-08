import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useCart } from '../cart/useCart.ts'
import { brand } from '../data/brand.ts'
import { menu } from '../data/menu.ts'
import { firstErrorField, type CheckoutField, type OrderSnapshot } from '../data/types.ts'
import { priceLines } from '../domain/cart.ts'
import { formatMoney } from '../domain/money.ts'
import { createLocalOrderSubmission } from '../domain/submission.ts'
import { demoDates, formatDisplayDate, keepTimeIfValid, listSlots, scheduleFromHours } from '../domain/time.ts'

const schedule = scheduleFromHours({
  open: brand.hours.open,
  close: brand.hours.close,
  prepMinutes: brand.prepMinutes,
  slotMinutes: brand.slotMinutes,
})

type CheckoutFormProps = {
  onSuccess: (order: OrderSnapshot) => void
}

export function CheckoutForm({ onSuccess }: CheckoutFormProps) {
  const { lines, clear } = useCart()
  const submission = useMemo(
    () =>
      createLocalOrderSubmission({
        catalog: menu,
        schedule,
        orderPrefix: brand.orderPrefix,
        delayMs: 500,
      }),
    [],
  )
  const lock = useRef(false)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')
  const [date, setDate] = useState(() => initialDate(new Date()))
  const [time, setTime] = useState('')
  const [errors, setErrors] = useState<Partial<Record<CheckoutField, string>>>({})
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const now = useMemo(() => new Date(nowMs), [nowMs])
  const { today, tomorrow } = demoDates(now)
  const slots = listSlots(date, now, schedule)
  const todaySlots = listSlots(today, now, schedule)
  const priced = priceLines(lines, menu)

  useEffect(() => {
    setDate((current) => {
      if (current === today || current === tomorrow) return current
      return listSlots(today, new Date(), schedule).length > 0 ? today : tomorrow
    })
  }, [today, tomorrow])

  useEffect(() => {
    const next = keepTimeIfValid(time, listSlots(date, new Date(nowMs), schedule))
    if (next === time) return
    setTime(next)
    if (time) {
      setErrors((current) => ({ ...current, time: 'Цей час уже недоступний. Оберіть інший слот.' }))
    }
  }, [date, nowMs, time])

  function fillTestData() {
    const clock = new Date()
    const dates = demoDates(clock)
    const optionsToday = listSlots(dates.today, clock, schedule)
    const nextDate = optionsToday.length > 0 ? dates.today : dates.tomorrow
    const nextSlots = listSlots(nextDate, clock, schedule)
    setNowMs(clock.getTime())
    setName('Олена')
    setPhone('+380 67 000 00 00')
    setComment('')
    setDate(nextDate)
    setTime(nextSlots[0] ?? '')
    setErrors({})
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lock.current) return
    lock.current = true
    setPending(true)
    try {
      const result = await submission.submit({
        lines: lines.map((line) => ({ id: line.id, quantity: line.quantity })),
        name,
        phone,
        date,
        time,
        comment,
      })
      if (!result.ok) {
        setNowMs(Date.now())
        setErrors(result.errors)
        const field = firstErrorField(result.errors)
        window.setTimeout(() => focusField(field), 0)
        return
      }
      clear()
      onSuccess(result.order)
    } finally {
      lock.current = false
      setPending(false)
    }
  }

  return (
    <form className="checkout" noValidate onSubmit={(event) => void onSubmit(event)}>
      <div className="test-note">
        <p>Для демонстрації можна ввести будь-яке ім’я та тестовий номер. Заявку нікуди не надсилаємо.</p>
        <button type="button" className="btn btn-ghost" onClick={fillTestData} disabled={pending}>
          Підставити тестові дані
        </button>
      </div>
      <div className="form-layout">
        <div className="fields">
          <div className="field">
            <label htmlFor="field-name">Ім’я</label>
            <input
              id="field-name"
              name="name"
              autoComplete="name"
              value={name}
              maxLength={60}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? 'name-error' : undefined}
              onChange={(event) => {
                setName(event.target.value)
                setErrors((current) => ({ ...current, name: undefined }))
              }}
            />
            {errors.name ? (
              <p id="name-error" className="field-error">
                {errors.name}
              </p>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="field-phone">Номер телефону</label>
            <input
              id="field-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0XXXXXXXXX або +380XXXXXXXXX"
              value={phone}
              maxLength={25}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? 'phone-error phone-hint' : 'phone-hint'}
              onChange={(event) => {
                setPhone(event.target.value)
                setErrors((current) => ({ ...current, phone: undefined }))
              }}
            />
            <p id="phone-hint" className="hint">
              Формат 0XXXXXXXXX або +380XXXXXXXXX
            </p>
            {errors.phone ? (
              <p id="phone-error" className="field-error">
                {errors.phone}
              </p>
            ) : null}
          </div>
          <fieldset className="field" aria-describedby={errors.date ? 'date-error' : undefined}>
            <legend>Дата самовивозу</legend>
            <div className="choices">
              <label className="choice">
                <input
                  id="field-date-today"
                  type="radio"
                  name="pickup-date"
                  value={today}
                  checked={date === today}
                  onChange={() => {
                    setDate(today)
                    setErrors((current) => ({ ...current, date: undefined }))
                  }}
                />
                <span>Сьогодні, {formatDisplayDate(today)}</span>
              </label>
              <label className="choice">
                <input
                  id="field-date-tomorrow"
                  type="radio"
                  name="pickup-date"
                  value={tomorrow}
                  checked={date === tomorrow}
                  onChange={() => {
                    setDate(tomorrow)
                    setErrors((current) => ({ ...current, date: undefined }))
                  }}
                />
                <span>Завтра, {formatDisplayDate(tomorrow)}</span>
              </label>
            </div>
            {todaySlots.length === 0 ? <p className="hint">Сьогодні вільних слотів немає. Оберіть завтра.</p> : null}
            {errors.date ? (
              <p id="date-error" className="field-error">
                {errors.date}
              </p>
            ) : null}
          </fieldset>
          <div className="field">
            <label htmlFor="field-time">Бажаний час</label>
            <select
              id="field-time"
              name="time"
              value={slots.includes(time) ? time : ''}
              disabled={slots.length === 0}
              aria-invalid={errors.time ? true : undefined}
              aria-describedby={errors.time ? 'time-error time-hint' : 'time-hint'}
              onChange={(event) => {
                setTime(event.target.value)
                setErrors((current) => ({ ...current, time: undefined }))
              }}
            >
              <option value="">{slots.length === 0 ? 'Немає вільних слотів' : 'Оберіть час'}</option>
              {slots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            <p id="time-hint" className="hint">
              Час є побажанням до підтвердження командою. Інтервал {brand.slotMinutes} хвилин.
            </p>
            {errors.time ? (
              <p id="time-error" className="field-error">
                {errors.time}
              </p>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="field-comment">Коментар</label>
            <textarea
              id="field-comment"
              name="comment"
              maxLength={250}
              value={comment}
              aria-invalid={errors.comment ? true : undefined}
              aria-describedby={errors.comment ? 'comment-error comment-hint' : 'comment-hint'}
              onChange={(event) => {
                setComment(event.target.value.slice(0, 250))
                setErrors((current) => ({ ...current, comment: undefined }))
              }}
            />
            <p id="comment-hint" className="hint">
              Необов’язково. {comment.trim().length}/250
            </p>
            {errors.comment ? (
              <p id="comment-error" className="field-error">
                {errors.comment}
              </p>
            ) : null}
          </div>
        </div>
        <aside className="summary" aria-label="Підсумок замовлення">
          <h3>Ваше замовлення</h3>
          {priced.ok ? (
            <>
              <ul>
                {priced.lines.map((line) => (
                  <li key={line.id}>
                    <span>
                      {line.name} × {line.quantity}
                    </span>
                    <span>{formatMoney(line.lineTotalKopiykas)}</span>
                  </li>
                ))}
              </ul>
              <p className="summary-total">
                Разом <strong>{formatMoney(priced.totalKopiykas)}</strong>
              </p>
            </>
          ) : (
            <p id="form-error" tabIndex={-1} className={errors.cart ? 'field-error' : 'hint'}>
              {errors.cart ?? priced.message}
            </p>
          )}
        </aside>
      </div>
      {errors.cart && priced.ok ? (
        <p id="form-error" tabIndex={-1} className="field-error">
          {errors.cart}
        </p>
      ) : null}
      <button className="btn submit" type="submit" disabled={pending} aria-busy={pending}>
        {pending ? 'Оформлюємо…' : 'Оформити демозамовлення'}
      </button>
    </form>
  )
}

function initialDate(now: Date): string {
  const { today, tomorrow } = demoDates(now)
  return listSlots(today, now, schedule).length > 0 ? today : tomorrow
}

function focusField(field: CheckoutField | null) {
  if (!field || field === 'cart') {
    document.getElementById('form-error')?.focus()
    return
  }
  if (field === 'date') {
    const selected = document.querySelector<HTMLInputElement>('input[name="pickup-date"]:checked')
    ;(selected ?? document.getElementById('field-date-today'))?.focus()
    return
  }
  document.getElementById(`field-${field}`)?.focus()
}
