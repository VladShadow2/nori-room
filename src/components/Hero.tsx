import heroRoll from '../assets/nori-room-hero-roll.webp'
import { brand } from '../data/brand.ts'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-band">
        <div className="hero-slash" aria-hidden="true" />
        <div className="wrap hero-copy">
          <h1 id="hero-title">{brand.tagline}</h1>
          <p>{brand.intro}</p>
          <a className="btn btn-contrast" href="#menu">
            Дивитися меню
          </a>
        </div>
        <div className="hero-mark" aria-hidden="true">
          <div className="hero-sun" />
          <img className="hero-roll" src={heroRoll} alt="" width={720} height={658} />
        </div>
      </div>
      <div className="hero-stage">
        <img
          className="hero-panorama"
          src={brand.heroImage ?? undefined}
          alt={brand.heroImageAlt}
          width={1024}
          height={341}
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </section>
  )
}
