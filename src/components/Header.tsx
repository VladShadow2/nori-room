import { brand } from '../data/brand.ts'
import { winterDecor } from '../data/season.ts'
import { formatMoney } from '../domain/money.ts'
import { useCart } from '../cart/useCart.ts'
import { SeasonalDecor } from './SeasonalDecor.tsx'

type HeaderProps = {
  cartOpen: boolean
  onOpenCart: (button: HTMLButtonElement) => void
}

export function Header({ cartOpen, onOpenCart }: HeaderProps) {
  const { count, totalKopiykas } = useCart()
  const cartLabel = count > 0 ? `Кошик, ${count} шт, ${formatMoney(totalKopiykas)}` : 'Кошик'

  return (
    <header className={winterDecor ? 'header header-winter' : 'header'}>
      <a className="skip" href="#menu">
        До меню
      </a>
      <SeasonalDecor part="garland" />
      <div className="wrap header-inner">
        <a className="logo" href="#top">
          {brand.name}
        </a>
        <nav className="nav" aria-label="Розділи сторінки">
          <a href="#menu">Меню</a>
          <a href="#pickup">Самовивіз</a>
        </nav>
        <button
          id="open-cart"
          className="cart-button"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={cartOpen}
          aria-controls="cart-panel"
          aria-label={cartLabel}
          onClick={(event) => onOpenCart(event.currentTarget)}
        >
          <span aria-hidden="true">Кошик</span>
          {count > 0 ? <span className="cart-badge">{count}</span> : null}
        </button>
      </div>
    </header>
  )
}
