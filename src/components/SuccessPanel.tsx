import { useEffect, useMemo, useRef, useState } from 'react'
import { brand } from '../data/brand.ts'
import type { OrderSnapshot } from '../data/types.ts'
import { DEMO_ORDER_STATUS } from '../domain/order.ts'
import { formatMoney } from '../domain/money.ts'
import { formatTeamMessage } from '../domain/telegram.ts'
import { formatDisplayDate } from '../domain/time.ts'

type SuccessPanelProps = {
  order: OrderSnapshot
  onMenu: () => void
}

export function SuccessPanel({ order, onMenu }: SuccessPanelProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const previewRef = useRef<HTMLPreElement>(null)
  const [preview, setPreview] = useState(false)
  const [copied, setCopied] = useState(false)
  const [hint, setHint] = useState('')
  const message = useMemo(() => formatTeamMessage(order, brand.name), [order])

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  async function copyMessage() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard-unavailable')
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setHint('')
    } catch {
      setCopied(false)
      setHint('Автокопіювання недоступне. Виділіть текст і скопіюйте його вручну.')
      const node = previewRef.current
      if (!node) return
      node.focus()
      const range = document.createRange()
      range.selectNodeContents(node)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }

  return (
    <div className="receipt-flow">
      <div className="receipt" role="status">
        <h2 id="receipt-title" ref={titleRef} tabIndex={-1}>
          Демозамовлення створено
        </h2>
        <div className="receipt-facts">
          <p>
            <span>Номер заявки</span>
            <strong>{order.number}</strong>
          </p>
          <p>
            <strong>
              Самовивіз · {formatDisplayDate(order.pickupDate)}, {order.pickupTime}
            </strong>
          </p>
          <p>
            <span>Сума</span>
            <strong>{formatMoney(order.totalKopiykas)}</strong>
          </p>
        </div>
        <p className="receipt-status">{DEMO_ORDER_STATUS}</p>
        <p className="demo-note">Демонстрація. Заявку нікуди не надіслано.</p>
        <div className="success-actions">
          <button type="button" className="btn" aria-expanded={preview} aria-controls="tg-preview" onClick={() => setPreview((open) => !open)}>
            {preview ? 'Сховати повідомлення для команди' : 'Показати повідомлення для команди'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onMenu}>
            До меню
          </button>
        </div>
      </div>
      {preview ? (
        <div id="tg-preview" className="tg-preview">
          <h3>Зразок сповіщення Telegram</h3>
          <pre ref={previewRef} tabIndex={0}>
            {message}
          </pre>
          <button type="button" className="btn btn-ghost" onClick={() => void copyMessage()}>
            Скопіювати повідомлення
          </button>
          {copied ? <p role="status">Скопійовано</p> : null}
          {hint ? <p role="status">{hint}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
