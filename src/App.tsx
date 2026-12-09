import { useCallback, useEffect, useRef, useState } from 'react'
import { CartProvider } from './cart/CartProvider.tsx'
import { useCart } from './cart/useCart.ts'
import { brand } from './data/brand.ts'
import { CartDrawer } from './components/CartDrawer.tsx'
import { Header } from './components/Header.tsx'
import { Hero } from './components/Hero.tsx'
import { MenuSection } from './components/MenuSection.tsx'
import { PickupSection } from './components/PickupSection.tsx'
import { formatMoney } from './domain/money.ts'
import { SeasonalDecor } from './components/SeasonalDecor.tsx'
import { focusSection } from './lib/motion.ts'

export default function App() {
  useEffect(() => {
    document.title = `${brand.name} — самовивіз`
  }, [])

  return (
    <CartProvider>
      <Shell />
    </CartProvider>
  )
}

function Shell() {
  const [cartOpen, setCartOpen] = useState(false)
  const openerRef = useRef<HTMLElement | null>(null)
  const { count, totalKopiykas } = useCart()

  const closeCart = useCallback(() => {
    setCartOpen(false)
    const opener = openerRef.current
    window.setTimeout(() => {
      if (opener && opener.isConnected) opener.focus()
      else document.getElementById('open-cart')?.focus()
    }, 0)
  }, [])

  function openCart(button: HTMLButtonElement) {
    openerRef.current = button
    setCartOpen(true)
  }

  function showSection(id: string) {
    setCartOpen(false)
    window.setTimeout(() => focusSection(id), 0)
  }

  return (
    <>
      <div id="page" className={count > 0 ? 'page has-dock' : 'page'} inert={cartOpen ? true : undefined}>
        <SeasonalDecor part="snow" />
        <Header cartOpen={cartOpen} onOpenCart={openCart} />
        <main id="top">
          <Hero />
          <MenuSection />
          <PickupSection />
        </main>
        <footer className="footer wrap">
          <p>
            {brand.name} · демонстраційний сайт · самовивіз
          </p>
        </footer>
        {count > 0 ? (
          <button
            id="open-cart-dock"
            className="cart-dock"
            type="button"
            aria-label={`Кошик, ${count} шт, ${formatMoney(totalKopiykas)}`}
            onClick={(event) => openCart(event.currentTarget)}
          >
            Кошик · {formatMoney(totalKopiykas)}
          </button>
        ) : null}
      </div>
      <CartDrawer open={cartOpen} onClose={closeCart} onShowSection={showSection} />
    </>
  )
}
