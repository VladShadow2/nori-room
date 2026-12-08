import type { MenuCategory, MenuItem } from './types.ts'
import { publicUrl } from './public-url.ts'

export const categoryFilters = [
  { id: 'all', label: 'Усе' },
  { id: 'sets', label: 'Сети' },
  { id: 'rolls', label: 'Роли' },
  { id: 'drinks', label: 'Напої' },
] as const

export type MenuFilter = (typeof categoryFilters)[number]['id']

const categoryLabels: Record<MenuCategory, string> = {
  sets: 'Сети',
  rolls: 'Роли',
  drinks: 'Напої',
}

export function categoryLabel(category: MenuCategory): string {
  return categoryLabels[category]
}

function catalogImage(file: string): string {
  return publicUrl(`images/menu/${file}`)
}

/** Умовне меню. Ціни в цілих копійках. */
export const menu: MenuItem[] = [
  {
    id: 'set-kioto',
    name: 'Сет «Кіото»',
    category: 'sets',
    composition: 'Лосось, тунець, вугор, авокадо, огірок',
    portion: '32 шматочки · 960 г',
    priceKopiykas: 89900,
    image: catalogImage('kyoto.webp'),
    imageAlt: 'Сет «Кіото»',
    available: true,
  },
  {
    id: 'set-nori',
    name: 'Сет «Норі»',
    category: 'sets',
    composition: 'Лосось, креветка, вершковий сир, огірок',
    portion: '24 шматочки · 720 г',
    priceKopiykas: 74900,
    image: catalogImage('nori.webp'),
    imageAlt: 'Сет «Норі»',
    available: true,
  },
  {
    id: 'set-hosomaki',
    name: 'Сет «Хосомакі»',
    category: 'sets',
    composition: 'Лосось, тунець, огірок, авокадо',
    portion: '18 шматочків · 410 г',
    priceKopiykas: 42900,
    image: catalogImage('hosomaki.webp'),
    imageAlt: 'Сет «Хосомакі»',
    available: false,
  },
  {
    id: 'roll-filadelfiia',
    name: 'Філадельфія',
    category: 'rolls',
    composition: 'Лосось, вершковий сир, огірок',
    portion: '8 шматочків · 260 г',
    priceKopiykas: 32900,
    image: catalogImage('philadelphia.webp'),
    imageAlt: 'Філадельфія',
    available: true,
  },
  {
    id: 'roll-kaliforniia',
    name: 'Каліфорнія',
    category: 'rolls',
    composition: 'Сурімі, авокадо, огірок, тобіко',
    portion: '8 шматочків · 230 г',
    priceKopiykas: 27900,
    image: catalogImage('california.webp'),
    imageAlt: 'Каліфорнія',
    available: true,
  },
  {
    id: 'roll-unagi',
    name: 'Унагі',
    category: 'rolls',
    composition: 'Вугор, огірок, соус унагі, кунжут',
    portion: '8 шматочків · 250 г',
    priceKopiykas: 34900,
    image: catalogImage('unagi.webp'),
    imageAlt: 'Унагі',
    available: true,
  },
  {
    id: 'roll-ovochevyi',
    name: 'Овочевий рол',
    category: 'rolls',
    composition: 'Авокадо, огірок, солодкий перець, салат',
    portion: '8 шматочків · 210 г',
    priceKopiykas: 18900,
    image: catalogImage('vegetable-roll.webp'),
    imageAlt: 'Овочевий рол',
    available: true,
  },
  {
    id: 'drink-zelenyi-chai',
    name: 'Зелений чай',
    category: 'drinks',
    composition: 'Сенча, без цукру',
    portion: '450 мл',
    priceKopiykas: 6500,
    image: catalogImage('green-tea.webp'),
    imageAlt: 'Зелений чай',
    available: true,
  },
  {
    id: 'drink-limonad',
    name: 'Лимонад юдзу',
    category: 'drinks',
    composition: 'Юдзу, газована вода, м’ята',
    portion: '400 мл',
    priceKopiykas: 8900,
    image: catalogImage('lemonade.webp'),
    imageAlt: 'Лимонад юдзу',
    available: true,
  },
]

export function findMenuItem(id: string): MenuItem | undefined {
  return menu.find((item) => item.id === id)
}
