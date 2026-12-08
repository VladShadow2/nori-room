import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { normalizeUaPhone } from './phone.ts'

describe('normalizeUaPhone', () => {
  const valid: Array<[string, string]> = [
    ['0671234567', '+380671234567'],
    ['  067 123 45 67  ', '+380671234567'],
    ['(067) 123-45-67', '+380671234567'],
    ['+380671234567', '+380671234567'],
    ['+380 (67) 123-45-67', '+380671234567'],
    ['+38 067 123 45 67', '+380671234567'],
    ['380671234567', '+380671234567'],
    ['+380.67.123.45.67', '+380671234567'],
  ]

  for (const [input, expected] of valid) {
    it(`нормалізує ${input}`, () => {
      assert.equal(normalizeUaPhone(input), expected)
    })
  }

  for (const input of ['', '   ', '123', '067123456', '06712345678', '+3806712345678', '1234567890', 'hello', '+1 202 555 0143', '++380671234567']) {
    it(`відхиляє ${JSON.stringify(input)}`, () => {
      assert.equal(normalizeUaPhone(input), null)
    })
  }
})
