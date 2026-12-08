import hero from '../assets/nori-room-hero.webp'

export type BrandContacts = {
  address: string | null
  phone: string | null
  mapsUrl: string | null
}

export type Brand = {
  name: string
  tagline: string
  intro: string
  orderPrefix: string
  cartStorageKey: string
  timezone: 'Europe/Kyiv'
  daysLabel: string
  hours: { open: string; close: string }
  prepMinutes: number
  slotMinutes: number
  contacts: BrandContacts
  contactsNote: string
  about: readonly string[]
  steps: readonly string[]
  pickupIntro: string
  heroImage: string | null
  heroImageAlt: string
}

/**
 * Умовний бренд, графік і контакти демо.
 * Щоб адаптувати сайт під заклад, змініть цей модуль і src/data/menu.ts.
 */
export const brand: Brand = {
  name: 'NORI ROOM',
  tagline: 'Суші на твій час',
  intro: 'Обери сет і забери його у зручний час.',
  orderPrefix: 'NR',
  cartStorageKey: 'nori-room.cart.v1',
  timezone: 'Europe/Kyiv',
  daysLabel: 'Щодня',
  hours: { open: '11:00', close: '21:00' },
  prepMinutes: 30,
  slotMinutes: 15,
  contacts: {
    address: null,
    phone: null,
    mapsUrl: null,
  },
  contactsNote: 'Адресу та телефон додамо для вашого закладу.',
  about: [
    'NORI ROOM — вигаданий суші-бар з однією точкою самовивозу. Це демонстрація замовлення, а не сторінка реального закладу.',
    'Назви страв, ціни й графік умовні. Їх можна замінити даними вашого бару, не змінюючи компоненти інтерфейсу.',
  ],
  steps: [
    'Обираєте страви в меню.',
    'Вказуєте дату й бажаний час самовивозу.',
    'Залишаєте ім’я та телефон.',
    'Команда підтверджує заявку перед видачею.',
  ],
  pickupIntro:
    'Готуємо замовлення до обраного часу. Слот у формі — побажання, доки команда його не підтвердить.',
  heroImage: hero,
  heroImageAlt: 'Сет ролів із лососем, тунцем та вугром',
}
