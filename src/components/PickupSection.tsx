import { useState } from 'react'
import type { OrderSnapshot } from '../data/types.ts'
import { focusSection } from '../lib/motion.ts'
import { PickupIntro } from './AboutSection.tsx'
import { CheckoutForm } from './CheckoutForm.tsx'
import { SuccessPanel } from './SuccessPanel.tsx'

export function PickupSection() {
  const [order, setOrder] = useState<OrderSnapshot | null>(null)

  return (
    <section id="pickup" className="section wrap" tabIndex={-1} aria-labelledby="pickup-title">
      <PickupIntro />
      {order ? (
        <SuccessPanel
          order={order}
          onMenu={() => {
            focusSection('menu')
          }}
        />
      ) : (
        <CheckoutForm onSuccess={setOrder} />
      )}
    </section>
  )
}
