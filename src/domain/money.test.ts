import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { formatMoney } from './money.ts'

describe('formatMoney', () => {
  it('форматує цілі гривні і копійки', () => {
    assert.equal(formatMoney(89900), '899 грн')
    assert.equal(formatMoney(0), '0 грн')
    assert.match(formatMoney(89050), /^890,50 грн$/)
    assert.match(formatMoney(100000), /^1\s000 грн$/)
    assert.match(formatMoney(155700), /^1\s557 грн$/)
  })
})
