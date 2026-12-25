import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gradeBounds, ageBounds } from '../src/bounds.js'

test('age endpoints move independently', () => {
  for (const [op, a] of [
    ['>=', 18],
    ['>', 19],
    ['no younger than', 18],
    ['older than', 19],
  ])
    for (const [top, b] of [
      ['<=', 30],
      ['<', 29],
      ['not over', 30],
      ['under', 29],
    ]) {
      const r = ageBounds('age ' + op + ' # and ' + top + ' # years', [18, 30])
      assert.deepEqual([r.lo, r.hi], [a, b])
    }
  assert.ok(ageBounds('age at least # and # credits', [18, 20]).problem)
})

test('the scale is explicitly named, including when it comes first', () => {
  assert.equal(gradeBounds('on a # scale, gpa must exceed #', [500, 418]).lo, 419)
  assert.equal(gradeBounds('minimum gpa # on a scale of #', [351, 500]).hi, 500)
  assert.ok(gradeBounds('minimum gpa # on # june', [350, 500]).problem)
})
