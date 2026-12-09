import type { ReactNode } from 'react'
import type { CategoryIconName } from '../data/menu.ts'

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

const line: Record<CategoryIconName, ReactNode> = {
  all: (
    <Frame>
      <rect x="6" y="6" width="14" height="14" rx="3" />
      <rect x="28" y="6" width="14" height="14" rx="3" />
      <rect x="6" y="28" width="14" height="14" rx="3" />
      <rect x="28" y="28" width="14" height="14" rx="3" />
    </Frame>
  ),
  sets: (
    <Frame>
      <circle cx="10" cy="24" r="5" />
      <circle cx="24" cy="24" r="5" />
      <circle cx="38" cy="24" r="5" />
    </Frame>
  ),
  signature: (
    <Frame>
      <path d="M24 6 42 24 24 42 6 24 24 6Z" />
      <path d="M24 16 32 24 24 32 16 24 24 16Z" />
    </Frame>
  ),
  baked: (
    <Frame>
      <path d="M24 6c2 6 10 8 10 16a10 10 0 0 1-20 0c0-4 2-7 5-9 0 4 3 5 5 3-1-4 0-8 0-10Z" />
    </Frame>
  ),
  dragons: (
    <Frame>
      <path d="M4 24c6-4 14-4 18 1 2 3 3 6 0 8-6 2-13 0-17-4" />
      <path d="M16 18 13 8M20 17l5-8" />
      <path d="M6 25c-4 3-3 6 1 6" />
      <ellipse cx="13" cy="24" rx="2.2" ry="1.2" />
      <path d="M20 27c6-7 11 2 17-1 6-3 9 4 12 1" />
      <path d="M28 30c-1 6-4 7-6 4M35 29c2 6 5 6 6 3" />
    </Frame>
  ),
  philadelphia: (
    <Frame>
      <ellipse cx="24" cy="28" rx="14" ry="8" />
      <path d="M12 26c1-8 6-14 12-14s11 6 12 14" />
    </Frame>
  ),
  california: (
    <Frame>
      <ellipse cx="24" cy="26" rx="12" ry="8" />
      <circle cx="12" cy="16" r="1.4" />
      <circle cx="24" cy="12" r="1.4" />
      <circle cx="36" cy="16" r="1.4" />
      <circle cx="38" cy="28" r="1.4" />
    </Frame>
  ),
  bonito: (
    <Frame>
      <ellipse cx="24" cy="30" rx="13" ry="7" />
      <path d="M12 20c2-4 3-4 5 0M21 16c2-5 3-5 5 0M31 20c2-4 3-4 5 0" />
    </Frame>
  ),
  cucumber: (
    <Frame>
      <circle cx="24" cy="24" r="14" />
      <circle cx="24" cy="24" r="6" />
      <circle cx="24" cy="20" r="1" fill="currentColor" stroke="none" />
      <circle cx="28" cy="26" r="1" fill="currentColor" stroke="none" />
      <circle cx="20" cy="26" r="1" fill="currentColor" stroke="none" />
    </Frame>
  ),
  vegetarian: (
    <Frame>
      <path d="M10 36C16 22 24 12 40 8 36 22 28 32 10 36Z" />
      <path d="M16 30c6-4 12-10 16-16" />
    </Frame>
  ),
  maki: (
    <Frame>
      <path d="M14 16h16c4 0 8 3.6 8 8s-4 8-8 8H14" />
      <ellipse cx="14" cy="24" rx="5" ry="8" />
    </Frame>
  ),
  nigiri: (
    <Frame>
      <path d="M12 32c0-6 5-10 12-10s12 4 12 10-5 8-12 8-12-2-12-8Z" />
      <path d="M14 28c2-8 6-12 10-12 6 0 10 4 12 12" />
    </Frame>
  ),
  mochi: (
    <Frame>
      <circle cx="24" cy="24" r="13" />
      <path d="M17 20c2-3 5-4 7-4" />
    </Frame>
  ),
  salads: (
    <Frame>
      <path d="M8 24h32c-1 9-7 14-16 14S9 33 8 24Z" />
      <path d="M24 24c0-8 4-14 10-16-3 6-2 10 1 14" />
    </Frame>
  ),
  drinks: (
    <Frame>
      <path d="M16 8h16l-2 26a5 5 0 0 1-5 4 5 5 0 0 1-5-4L16 8Z" />
      <path d="M15 16h18" />
    </Frame>
  ),
}

const color: Record<CategoryIconName, ReactNode> = {
  all: (
    <Frame>
      <rect x="5" y="5" width="17" height="17" rx="4" fill="#ffc7a3" />
      <path d="M8 16c2-4 5-6 8-4" stroke="#e37a55" stroke-width="1.6" fill="none" />
      <rect x="26" y="5" width="17" height="17" rx="4" fill="#e15b4a" />
      <rect x="5" y="26" width="17" height="17" rx="4" fill="#1c241c" />
      <rect x="9" y="30" width="9" height="9" rx="4.5" fill="#fff4e8" />
      <rect x="26" y="26" width="17" height="17" rx="4" fill="#7d9a62" />
    </Frame>
  ),
  sets: (
    <Frame>
      <ellipse cx="24" cy="30" rx="18" ry="8" fill="#3a2a24" />
      <ellipse cx="12" cy="22" rx="6" ry="5" fill="#ffb089" />
      <ellipse cx="24" cy="20" rx="6" ry="5" fill="#1c241c" />
      <ellipse cx="24" cy="20" rx="3" ry="2.4" fill="#fff4e8" />
      <ellipse cx="36" cy="22" rx="6" ry="5" fill="#e15b4a" />
    </Frame>
  ),
  signature: (
    <Frame>
      <path d="M24 4 44 24 24 44 4 24 24 4Z" fill="#f0c36a" />
      <path d="M24 14 34 24 24 34 14 24 24 14Z" fill="#8c2618" />
      <circle cx="24" cy="24" r="3" fill="#fff4e8" />
    </Frame>
  ),
  baked: (
    <Frame>
      <path d="M24 4c2 7 12 9 12 18a12 12 0 0 1-24 0c0-5 3-8 6-11 0 5 4 6 6 3 0-5 0-8 0-10Z" fill="#f0a35a" />
      <path d="M24 16c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 2 3 3 1 0-2 0-4 0-5Z" fill="#fff4e8" />
      <ellipse cx="24" cy="34" rx="8" ry="4" fill="#c46a3a" />
    </Frame>
  ),
  dragons: (
    <Frame>
      <path d="M3 25c7-6 16-6 21 1 3-7 12-8 16-2 8 4 9 13 4 17 9-3 15 4 14 10-7 3-13-1-17-6-5 7-14 8-20 4-4 4-10 2-12-2 3-5 4-8 3-12-5 2-8-1-1-6z" fill="#f0c36a" />
      <path d="M16 18 12 6M21 16l6-9" fill="none" stroke="#f0c36a" stroke-width="2.4" stroke-linecap="round" />
      <path d="M5 24c-4 3-3 7 1 6" fill="none" stroke="#fff4e8" stroke-width="1.6" stroke-linecap="round" />
      <ellipse cx="14" cy="24" rx="2.4" ry="1.4" fill="#fff4e8" />
      <path d="M27 31c-1 6-4 7-6 4M35 30c2 6 5 6 6 3" fill="none" stroke="#f0c36a" stroke-width="2.4" stroke-linecap="round" />
    </Frame>
  ),
  philadelphia: (
    <Frame>
      <ellipse cx="24" cy="30" rx="15" ry="8" fill="#fff4e8" />
      <path d="M11 27c1-10 6-16 13-16s12 6 13 16" fill="#ffb089" />
      <path d="M18 28c2 3 10 3 12 0" stroke="#7d9a62" stroke-width="2" fill="none" />
    </Frame>
  ),
  california: (
    <Frame>
      <ellipse cx="24" cy="27" rx="14" ry="9" fill="#fff4e8" />
      <ellipse cx="24" cy="27" rx="8" ry="5" fill="#1c241c" />
      <circle cx="24" cy="27" r="2.4" fill="#7d9a62" />
      <circle cx="10" cy="16" r="2" fill="#f0a35a" />
      <circle cx="24" cy="11" r="2" fill="#f0a35a" />
      <circle cx="38" cy="16" r="2" fill="#f0a35a" />
      <circle cx="40" cy="28" r="2" fill="#f0a35a" />
    </Frame>
  ),
  bonito: (
    <Frame>
      <ellipse cx="24" cy="31" rx="14" ry="8" fill="#fff4e8" />
      <path d="M12 24c2-7 4-8 7-1M20 20c2-8 4-8 6 0M30 23c2-7 4-7 6 0" stroke="#6b4632" stroke-width="1.8" fill="none" stroke-linecap="round" />
      <ellipse cx="24" cy="32" rx="6" ry="3" fill="#ffb089" />
    </Frame>
  ),
  cucumber: (
    <Frame>
      <ellipse cx="24" cy="26" rx="14" ry="9" fill="#fff4e8" />
      <path d="M8 24c6-10 26-12 32 0-4 6-10 8-16 8S12 30 8 24Z" fill="#3f8a52" />
      <path d="M16 24h16" stroke="#d7efc8" stroke-width="1.4" />
    </Frame>
  ),
  vegetarian: (
    <Frame>
      <path d="M8 38C16 20 26 10 42 6 36 24 26 34 8 38Z" fill="#3f8a52" />
      <path d="M16 32c8-6 14-14 18-20" stroke="#d7efc8" stroke-width="1.6" fill="none" />
      <circle cx="30" cy="28" r="4" fill="#7d9a62" />
    </Frame>
  ),
  maki: (
    <Frame>
      <rect x="8" y="16" width="32" height="16" rx="8" fill="#1c241c" />
      <rect x="12" y="19" width="24" height="10" rx="5" fill="#fff4e8" />
      <rect x="20" y="21" width="8" height="6" rx="3" fill="#e15b4a" />
    </Frame>
  ),
  nigiri: (
    <Frame>
      <path d="M10 33c0-7 6-12 14-12s14 5 14 12-6 9-14 9-14-2-14-9Z" fill="#fff4e8" />
      <path d="M12 28c2-10 7-16 12-16 7 0 12 6 14 16-4 2-22 2-26 0Z" fill="#ffb089" />
      <path d="M18 22c2 2 8 2 12 0" stroke="#fff4e8" stroke-width="1.2" fill="none" />
    </Frame>
  ),
  mochi: (
    <Frame>
      <circle cx="24" cy="25" r="13" fill="#f0a3b5" />
      <path d="M24 14c6 4 8 8 8 12" stroke="#fff4e8" stroke-width="1.5" fill="none" />
      <path d="M18 30c2 6 10 8 14 2" fill="#f0c36a" />
    </Frame>
  ),
  salads: (
    <Frame>
      <path d="M8 26h32c-1 10-8 16-16 16S9 36 8 26Z" fill="#fff4e8" />
      <path d="M14 24c2-10 8-14 10-14s8 6 10 14" fill="#3f8a52" />
      <path d="M20 20c3-6 8-8 10-2" fill="#7d9a62" />
    </Frame>
  ),
  drinks: (
    <Frame>
      <path d="M16 8h16l-2 24a6 6 0 0 1-6 5 6 6 0 0 1-6-5L16 8Z" fill="#fff4e8" />
      <path d="M17 16h14l-1.4 16a4 4 0 0 1-4 3.2 4 4 0 0 1-4-3.2L17 16Z" fill="#f0c36a" />
      <path d="M30 10c4-2 6 2 4 6" stroke="#3f8a52" stroke-width="1.6" fill="none" />
    </Frame>
  ),
}

export function CategoryIcon({ name, selected }: { name: CategoryIconName; selected: boolean }) {
  return <span className={selected ? 'category-icon is-color' : 'category-icon is-line'}>{selected ? color[name] : line[name]}</span>
}
