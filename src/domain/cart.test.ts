import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { MenuItem } from '../data/types.ts'
import { menu } from '../data/menu.ts'
import { loadCart, priceLines, readCart, saveCart, setLineQuantity } from './cart.ts'

const salmon: MenuItem = {
  id: 'salmon',
  name: 'Лосось',
  categories: ['philadelphia'],
  composition: 'Лосось',
  portion: '8 шматочків',
  priceKopiykas: 10000,
  image: null,
  imageAlt: 'Лосось',
  available: true,
}

const paused: MenuItem = { ...salmon, id: 'paused', name: 'Пауза', available: false, priceKopiykas: 5000 }

class MemoryStorage implements Storage {
  private map = new Map<string, string>()
  get length() {
    return this.map.size
  }
  clear() {
    this.map.clear()
  }
  getItem(key: string) {
    return this.map.get(key) ?? null
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null
  }
  removeItem(key: string) {
    this.map.delete(key)
  }
  setItem(key: string, value: string) {
    this.map.set(key, value)
  }
}

describe('кошик', () => {
  it('зберігає лише id і кількість', () => {
    const storage = new MemoryStorage()
    saveCart(storage, 'cart', [{ id: 'salmon', quantity: 2 }])
    const stored = JSON.parse(storage.getItem('cart') ?? '{}') as { lines: Array<Record<string, unknown>> }
    assert.deepEqual(stored.lines, [{ id: 'salmon', quantity: 2 }])
    assert.deepEqual(Object.keys(stored.lines[0] ?? {}).sort(), ['id', 'quantity'])
  })

  it('відновлює валідні рядки і відкидає пошкоджені', () => {
    const catalog = [salmon, paused]
    assert.deepEqual(readCart(null, catalog), { lines: [], dropped: false })
    assert.deepEqual(readCart('{', catalog), { lines: [], dropped: false })
    assert.deepEqual(readCart('[]', catalog), { lines: [], dropped: false })

    const raw = JSON.stringify({
      lines: [
        { id: 'salmon', quantity: 2, priceKopiykas: 1 },
        { id: 'salmon', quantity: 3 },
        { id: 'missing', quantity: 1 },
        { id: 'paused', quantity: 1 },
        { id: 'salmon-2', quantity: 0 },
        { id: 'nope', quantity: 1.5 },
        { id: 'bad-qty', quantity: 21 },
        { id: 'text', quantity: '2' },
        { nope: true },
      ],
    })

    assert.deepEqual(readCart(raw, catalog), {
      lines: [{ id: 'salmon', quantity: 2 }],
      dropped: true,
    })
  })

  it('продовжує роботу, якщо сховище кидає помилку', () => {
    const broken: Storage = {
      length: 0,
      clear() {},
      getItem() {
        throw new Error('denied')
      },
      key() {
        return null
      },
      removeItem() {},
      setItem() {
        throw new Error('denied')
      },
    }
    assert.deepEqual(loadCart(broken, 'cart', [salmon]), { lines: [], dropped: false })
    assert.doesNotThrow(() => saveCart(broken, 'cart', [{ id: 'salmon', quantity: 1 }]))
    assert.deepEqual(loadCart(null, 'cart', [salmon]).lines, [])
  })

  it('змінює кількість від 1 до 20 і видаляє рядок з нуля', () => {
    const once = setLineQuantity([], 'salmon', 1)
    assert.deepEqual(setLineQuantity(once, 'salmon', 0), [])
    assert.deepEqual(setLineQuantity(once, 'salmon', 25), [{ id: 'salmon', quantity: 20 }])
  })

  it('рахує підсумок з актуальних цін каталогу', () => {
    const priced = priceLines([{ id: 'salmon', quantity: 3 }], [salmon, paused])
    assert.equal(priced.ok, true)
    if (priced.ok) assert.equal(priced.totalKopiykas, 30000)
    assert.equal(priceLines([{ id: 'paused', quantity: 1 }], [salmon, paused]).ok, false)
    assert.equal(priceLines([], [salmon]).ok, false)
  })

  it('у демо-меню збережені ціни і кожна категорія має страву', () => {
    assert.equal(menu.length, 15)
    assert.equal(new Set(menu.map((item) => item.id)).size, menu.length)
    assert.equal(menu.filter((item) => !item.available).map((item) => item.id).join(), 'set-hosomaki')
    const prices: Record<string, number> = {
      'set-kioto': 89900,
      'set-nori': 74900,
      'set-hosomaki': 42900,
      'roll-filadelfiia': 32900,
      'roll-kaliforniia': 27900,
      'roll-unagi': 34900,
      'roll-ovochevyi': 18900,
      'drink-zelenyi-chai': 6500,
      'drink-limonad': 8900,
    }
    for (const [id, price] of Object.entries(prices)) {
      assert.equal(menu.find((item) => item.id === id)?.priceKopiykas, price)
    }
    const groups = ['sets', 'signature', 'baked', 'dragons', 'philadelphia', 'california', 'bonito', 'cucumber', 'vegetarian', 'maki', 'nigiri', 'mochi', 'salads', 'drinks'] as const
    for (const group of groups) {
      assert.ok(menu.some((item) => item.categories.includes(group)), group)
    }
    assert.equal(menu.filter((item) => item.categories.includes('sets')).length, 3)
    assert.ok(menu.find((item) => item.id === 'roll-zapechena-filadelfiia')?.categories.includes('baked'))
    assert.ok(menu.find((item) => item.id === 'roll-zapechena-filadelfiia')?.categories.includes('philadelphia'))
    for (const item of menu) {
      assert.equal(Number.isInteger(item.priceKopiykas), true)
      assert.ok(item.priceKopiykas > 0)
      assert.ok(item.portion.length > 0)
      assert.ok(item.categories.length > 0)
    }
  })
})
