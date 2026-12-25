import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRule, classify, modelInfo } from '../src/engine.js'
import batch from '../training/adaption-sample.json' with { type: 'json' }

const { rows } = batch

// Expected ranges are annotated separately from Gemma's binary labels.
// Sentence 5 is mandatory but the wording never states a minimum.
const ranges = [
  [350, 400],
  [420, 500],
  [300, 400],
  [380, 500],
  null,
  [400, 500],
  [18, 25],
  [18, 22],
  [19, 24],
  [18, 26],
  [20, 25],
  [18, 23],
]
test('Adaption batch separates binding language from numeric evidence', () => {
  assert.equal(rows.length, 24)
  let matches = 0
  rows.forEach(([policy, label], index) => {
    if (Number(classify(policy) >= modelInfo.threshold) === label) matches++
    const kind = index % 12 < 6 ? 'grade' : 'age'
    const result = readRule({ policy, kind })
    const expected = ranges[index]
    if (!expected) return assert.ok(result.problem, policy)
    assert.deepEqual([result.lo, result.hi], expected, policy)
    assert.ok(policy.includes(result.quote))
  })
  assert.ok(matches >= 23, 'Check which labels changed with npm run evaluate:adaption')
})

test('Historical ages cannot replace or override the current rule', () => {
  const previous = rows[21][0]
  const current = rows[9][0]
  for (const policy of [previous + ' ' + current, current + ' ' + previous]) {
    const r = readRule({ policy, kind: 'age' })
    assert.deepEqual([r.lo, r.hi], [18, 26])
    assert.deepEqual(r.ignored, [previous.slice(0, -1)])
    assert.equal(r.quote, current.slice(0, -1))
  }
})
