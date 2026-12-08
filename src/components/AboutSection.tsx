import { brand } from '../data/brand.ts'

function filled(value: string | null): string | null {
  const trimmed = value?.trim() ?? ''
  return trimmed.length > 0 ? trimmed : null
}

export function PickupIntro() {
  const address = filled(brand.contacts.address)
  const phone = filled(brand.contacts.phone)
  const mapsUrl = filled(brand.contacts.mapsUrl)
  const hasContacts = Boolean(address || phone || mapsUrl)

  return (
    <div className="pickup-intro">
      <div>
        <h2 id="pickup-title">Самовивіз</h2>
        <p>{brand.pickupIntro}</p>
        <p className="hours">
          {brand.daysLabel} {brand.hours.open}–{brand.hours.close}. Готуємо щонайменше {brand.prepMinutes} хвилин.
        </p>
        <ol className="steps">
          {brand.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {hasContacts ? (
          <div className="contact-actions">
            {address ? <p>{address}</p> : null}
            {phone ? (
              <a className="btn btn-ghost" href={`tel:${phone}`}>
                Зателефонувати
              </a>
            ) : null}
            {mapsUrl ? (
              <a className="btn btn-ghost" href={mapsUrl}>
                Прокласти маршрут
              </a>
            ) : null}
          </div>
        ) : (
          <p className="contacts-note">{brand.contactsNote}</p>
        )}
      </div>
      <div id="about" className="about-note" tabIndex={-1}>
        <p className="label">Про нас</p>
        {brand.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  )
}
