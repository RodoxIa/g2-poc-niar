import assert from 'node:assert/strict'
import test from 'node:test'

import {
  capLensText,
  shapeReply,
  truncateCodePoints,
} from '../node_modules/.cache/lens-text-tests/lens-text.js'

const noReply = 'No answer. Try again.'

test('shapeReply collapses whitespace and keeps short ASCII text', () => {
  assert.equal(shapeReply('  hello\n   world  ', noReply), 'hello world')
  assert.equal(shapeReply('', noReply), noReply)
  assert.equal(shapeReply(null, noReply), noReply)
})

test('shapeReply preserves Portuguese accents and CJK code points', () => {
  const portuguese = 'Ação   concluída com configuração válida.'
  assert.equal(shapeReply(portuguese, noReply), 'Ação concluída com configuração válida.')

  const cjk = '眼'.repeat(201)
  const shaped = shapeReply(cjk, noReply)
  assert.equal(Array.from(shaped).length, 200)
  assert.equal(shaped, '眼'.repeat(197) + '...')
})

test('shapeReply keeps a surrogate pair at the truncation boundary intact', () => {
  const reply = 'a'.repeat(196) + '😀' + 'b'.repeat(20)
  const shaped = shapeReply(reply, noReply)

  assert.equal(shaped, 'a'.repeat(196) + '😀...')
  assert.equal(Array.from(shaped).length, 200)
  assert.ok(!/[\uD800-\uDBFF]$/.test(shaped))
})

test('capLensText applies the 220-code-point render budget', () => {
  const text = 'a'.repeat(219) + '😀tail'
  const capped = capLensText(text)

  assert.equal(capped, 'a'.repeat(219) + '😀')
  assert.equal(Array.from(capped).length, 220)
})

test('truncateCodePoints handles empty text and exact limits', () => {
  assert.equal(truncateCodePoints('', 3), '')
  assert.equal(truncateCodePoints('ação', 4), 'ação')
  assert.equal(truncateCodePoints('ação', 3), 'açã')
})
