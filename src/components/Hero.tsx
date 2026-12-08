import { brand } from '../data/brand.ts'
import { FoodImage } from './FoodImage.tsx'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-band">
        <div className="hero-sun" aria-hidden="true" />
        <div className="hero-slash" aria-hidden="true" />
        <div className="wrap hero-copy">
          <h1 id="hero-title">{brand.tagline}</h1>
          <p>{brand.intro}</p>
          <a className="btn btn-contrast" href="#menu">
            Дивитися меню
          </a>
        </div>
      </div>
      <div className="hero-stage">
        <FoodImage className="hero-media" src={brand.heroImage} alt={brand.heroImageAlt} priority />
      </div>
    </section>
  )
}
