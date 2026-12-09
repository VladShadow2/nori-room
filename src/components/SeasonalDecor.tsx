import sprigA from '../assets/sprig-a.webp'
import sprigB from '../assets/sprig-b.webp'
import sprigC from '../assets/sprig-c.webp'
import { winterDecor } from '../data/season.ts'

const sprigs = [
  { src: sprigA, left: '-3%', w: 250, top: -214 },
  { src: sprigC, left: '8%', w: 220, top: -168 },
  { src: sprigB, left: '18%', w: 260, top: -222 },
  { src: sprigA, left: '30%', w: 230, top: -198 },
  { src: sprigC, left: '41%', w: 240, top: -184 },
  { src: sprigB, left: '52%', w: 248, top: -214 },
  { src: sprigA, left: '63%', w: 220, top: -186 },
  { src: sprigC, left: '73%', w: 230, top: -174 },
  { src: sprigB, left: '84%', w: 260, top: -224 },
  { src: sprigA, left: '93%', w: 220, top: -186 },
] as const

const lights = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const

const flakes = [
  { left: '6%', rest: '12%', delay: '-2s', duration: '14s', drift: '18px', size: 8 },
  { left: '18%', rest: '38%', delay: '-9s', duration: '11s', drift: '-14px', size: 6 },
  { left: '31%', rest: '64%', delay: '-4s', duration: '16s', drift: '22px', size: 7 },
  { left: '44%', rest: '22%', delay: '-12s', duration: '13s', drift: '-10px', size: 5 },
  { left: '57%', rest: '48%', delay: '-6s', duration: '15s', drift: '16px', size: 8 },
  { left: '69%', rest: '76%', delay: '-1s', duration: '12s', drift: '-18px', size: 6 },
  { left: '80%', rest: '28%', delay: '-8s', duration: '17s', drift: '12px', size: 5 },
  { left: '91%', rest: '58%', delay: '-3s', duration: '14s', drift: '-16px', size: 7 },
  { left: '12%', rest: '82%', delay: '-11s', duration: '18s', drift: '20px', size: 5 },
  { left: '25%', rest: '8%', delay: '-5s', duration: '13s', drift: '-12px', size: 6 },
  { left: '49%', rest: '70%', delay: '-14s', duration: '15s', drift: '14px', size: 7 },
  { left: '73%', rest: '44%', delay: '-7s', duration: '12s', drift: '-20px', size: 5 },
  { left: '86%', rest: '18%', delay: '-10s', duration: '16s', drift: '10px', size: 6 },
  { left: '38%', rest: '90%', delay: '-13s', duration: '14s', drift: '-8px', size: 8 },
] as const

/** Гірлянда і сніг. Вимикаються разом через `winterDecor`. */
export function SeasonalDecor({ part }: { part: 'garland' | 'snow' }) {
  if (!winterDecor) return null

  if (part === 'garland') {
    return (
      <div className="garland" aria-hidden="true">
        {sprigs.map((sprig, index) => (
          <img
            key={index}
            className="sprig"
            src={sprig.src}
            alt=""
            style={{
              left: sprig.left,
              ['--w' as string]: `${sprig.w}px`,
              ['--t' as string]: `${sprig.top}px`,
            }}
          />
        ))}
        {lights.map((light) => (
          <span key={light} />
        ))}
      </div>
    )
  }

  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={`${flake.left}-${flake.rest}`}
          className="flake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            ['--fall' as string]: flake.duration,
            ['--delay' as string]: flake.delay,
            ['--drift' as string]: flake.drift,
            ['--rest' as string]: flake.rest,
          }}
        />
      ))}
    </div>
  )
}
