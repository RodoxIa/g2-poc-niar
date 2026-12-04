import assert from 'node:assert/strict'
import test from 'node:test'

import { clampForLens } from '../src/llm.js'

test('clampForLens counts Unicode code points at the ellipsis boundary', () => {
  const reply = 'a'.repeat(158) + '😀' + 'b'.repeat(20)
  const clamped = clampForLens(reply)

  assert.equal(clamped, 'a'.repeat(158) + '😀…')
  assert.equal(Array.from(clamped).length, 160)
  assert.ok(!/[\uD800-\uDBFF]…$/.test(clamped))
})
