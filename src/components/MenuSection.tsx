import { useEffect, useRef, useState } from 'react'
import { useCart } from '../cart/useCart.ts'
import { categoryFilters, itemsInCategory, type MenuFilter } from '../data/menu.ts'
import type { MenuItem } from '../data/types.ts'
import { MAX_QUANTITY } from '../domain/cart.ts'
import { formatMoney } from '../domain/money.ts'
import { prefersReducedMotion } from '../lib/motion.ts'
import { CategoryIcon } from './CategoryIcon.tsx'
import { FoodImage } from './FoodImage.tsx'

export function MenuSection() {
  const [filter, setFilter] = useState<MenuFilter>('all')
  const [overflow, setOverflow] = useState(false)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)
  const visible = itemsInCategory(filter)

  const syncEdges = () => {
    const bar = barRef.current
    if (!bar) return
    const max = bar.scrollWidth - bar.clientWidth
    setOverflow(max > 4)
    setCanPrev(bar.scrollLeft > 4)
    setCanNext(bar.scrollLeft < max - 4)
  }

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    syncEdges()
    const observer = new ResizeObserver(syncEdges)
    observer.observe(bar)
    bar.addEventListener('scroll', syncEdges, { passive: true })
    return () => {
      observer.disconnect()
      bar.removeEventListener('scroll', syncEdges)
    }
  }, [])

  useEffect(() => {
    const bar = barRef.current
    const active = bar?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (!bar || !active) return
    const left = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2
    bar.scrollTo({
      left: Math.max(0, left),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [filter])

  const reveal = (button: HTMLButtonElement) => {
    const bar = barRef.current
    if (!bar) return
    const pad = 8
    const left = button.offsetLeft - pad
    const right = button.offsetLeft + button.offsetWidth + pad
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
    if (left < bar.scrollLeft) bar.scrollTo({ left: Math.max(0, left), behavior })
    else if (right > bar.scrollLeft + bar.clientWidth) {
      bar.scrollTo({ left: right - bar.clientWidth, behavior })
    }
  }

  const page = (direction: -1 | 1) => {
    const bar = barRef.current
    if (!bar) return
    bar.scrollBy({
      left: direction * Math.max(120, Math.round(bar.clientWidth * 0.86)),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="menu" className="menu-band" tabIndex={-1} aria-labelledby="menu-title">
      <div className="section wrap">
      <div className="section-head">
        <h2 id="menu-title">Меню</h2>
      </div>
      <div className={overflow ? 'filter-row is-overflow' : 'filter-row'}>
        <button
          type="button"
          className="filter-arrow"
          aria-label="Попередні категорії"
          disabled={!canPrev}
          onClick={() => page(-1)}
        >
          ‹
        </button>
        <div
          ref={barRef}
          className="filters"
          role="toolbar"
          aria-label="Категорії меню"
          onFocus={(event) => {
            const button = (event.target as HTMLElement).closest('button')
            if (button) reveal(button)
          }}
        >
          {categoryFilters.map((item) => {
            const selected = filter === item.id
            return (
              <button key={item.id} type="button" aria-pressed={selected} onClick={() => setFilter(item.id)}>
                <CategoryIcon name={item.icon} selected={selected} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          className="filter-arrow"
          aria-label="Наступні категорії"
          disabled={!canNext}
          onClick={() => page(1)}
        >
          ›
        </button>
      </div>
      {visible.length === 0 ? <p>У цій категорії немає позицій.</p> : null}
      <div className="menu-grid">
        {visible.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
      </div>
    </section>
  )
}

function MenuCard({ item }: { item: MenuItem }) {
  const { add, quantityOf, setQuantity } = useCart()
  const quantity = quantityOf(item.id)

  return (
    <article className={item.available ? 'item-card' : 'item-card is-unavailable'}>
      <div className="item-media">
        <FoodImage src={item.image} alt={item.name} priority />
        {!item.available ? (
          <p id={`${item.id}-state`} className="badge">
            Тимчасово недоступно
          </p>
        ) : null}
      </div>
      <div className="item-body">
        <h3>{item.name}</h3>
        <p className="portion">{item.portion}</p>
        <p className="composition">{item.composition}</p>
        <div className="item-footer">
          <p className="price">{formatMoney(item.priceKopiykas)}</p>
          <div className="item-action">
            {item.available && quantity > 0 ? (
              <QuantityControl name={item.name} quantity={quantity} onChange={(next) => setQuantity(item.id, next)} />
            ) : (
              <button
                type="button"
                className="btn"
                disabled={!item.available}
                aria-describedby={!item.available ? `${item.id}-state` : undefined}
                onClick={() => add(item.id)}
              >
                Додати
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

function QuantityControl({
  name,
  quantity,
  onChange,
}: {
  name: string
  quantity: number
  onChange: (quantity: number) => void
}) {
  return (
    <div className="qty" role="group" aria-label={`Кількість: ${name}`}>
      <button
        type="button"
        aria-label={quantity === 1 ? `Прибрати з кошика: ${name}` : `Зменшити кількість: ${name}`}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </button>
      <span>{quantity}</span>
      <button
        type="button"
        aria-label={`Збільшити кількість: ${name}`}
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  )
}
