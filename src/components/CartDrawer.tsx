import { useEffect, useRef } from 'react'
import { useCart } from '../cart/useCart.ts'
import { findMenuItem } from '../data/menu.ts'
import { MAX_QUANTITY } from '../domain/cart.ts'
import { formatMoney } from '../domain/money.ts'
import { FoodImage } from './FoodImage.tsx'

type CartDrawerProps = {
  open: boolean
  onClose: () => void
  onShowSection: (id: string) => void
}

export function CartDrawer({ open, onClose, onShowSection }: CartDrawerProps) {
  const { lines, setQuantity, totalKopiykas } = useCart()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    if (!panel) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.focus()

    const selector = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'

    function focusables() {
      if (!panel) return []
      return Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter((element) => !element.hasAttribute('disabled'))
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!first || !last) return
      if (!(active instanceof HTMLElement) || !panel?.contains(active) || active === panel) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
        return
      }
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!open) return null

  const rows = lines.flatMap((line) => {
    const item = findMenuItem(line.id)
    if (!item) return []
    return [{ line, item }]
  })

  return (
    <div className="cart-layer">
      <div className="backdrop" onClick={onClose} />
      <div
        id="cart-panel"
        ref={panelRef}
        className="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabIndex={-1}
      >
        <div className="cart-head">
          <h2 id="cart-title">Кошик</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрити кошик">
            ×
          </button>
        </div>
        {rows.length === 0 ? (
          <div className="empty-cart">
            <p>Кошик порожній.</p>
            <a
              className="btn btn-ghost"
              href="#menu"
              onClick={(event) => {
                event.preventDefault()
                onShowSection('menu')
              }}
            >
              Повернутися до меню
            </a>
          </div>
        ) : (
          <>
            <div className="cart-scroll">
            <ul className="cart-lines">
              {rows.map(({ line, item }) => (
                <li key={item.id}>
                  <FoodImage className="cart-thumb" src={item.image} alt="" />
                  <div className="line-meta">
                    <div className="line-top">
                      <p className="line-name">{item.name}</p>
                      <p className="line-total">{item.available ? formatMoney(item.priceKopiykas * line.quantity) : 'Не входить у суму'}</p>
                    </div>
                    {!item.available ? <p className="badge badge-inline">Тимчасово недоступно</p> : null}
                    <div className="line-actions">
                      <div className="qty" role="group" aria-label={`Кількість: ${item.name}`}>
                        <button
                          type="button"
                          aria-label={line.quantity === 1 ? `Прибрати з кошика: ${item.name}` : `Зменшити кількість: ${item.name}`}
                          onClick={() => setQuantity(item.id, line.quantity - 1)}
                        >
                          −
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Збільшити кількість: ${item.name}`}
                          disabled={!item.available || line.quantity >= MAX_QUANTITY}
                          onClick={() => setQuantity(item.id, line.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button type="button" className="text-button" onClick={() => setQuantity(item.id, 0)}>
                        Прибрати
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            </div>
            <div className="cart-foot">
              <p>
                Разом <strong>{formatMoney(totalKopiykas)}</strong>
              </p>
              <a
                className="btn"
                href="#pickup"
                onClick={(event) => {
                  event.preventDefault()
                  onShowSection('pickup')
                }}
              >
                До самовивозу
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
