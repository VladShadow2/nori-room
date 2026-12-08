import { useState } from 'react'
import { useCart } from '../cart/useCart.ts'
import { categoryFilters, menu, type MenuFilter } from '../data/menu.ts'
import type { MenuItem } from '../data/types.ts'
import { MAX_QUANTITY } from '../domain/cart.ts'
import { formatMoney } from '../domain/money.ts'
import { FoodImage } from './FoodImage.tsx'

export function MenuSection() {
  const [filter, setFilter] = useState<MenuFilter>('all')
  const visible = menu.filter((item) => filter === 'all' || item.category === filter)

  return (
    <section id="menu" className="section wrap" tabIndex={-1} aria-labelledby="menu-title">
      <div className="section-head">
        <h2 id="menu-title">Меню</h2>
      </div>
      <div className="filters" role="toolbar" aria-label="Категорії меню">
        {categoryFilters.map((item) => (
          <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? <p>У цій категорії немає позицій.</p> : null}
      <div className="menu-grid">
        {visible.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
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
        <FoodImage src={item.image} alt={item.name} />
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
