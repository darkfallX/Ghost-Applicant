import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRule, classify, modelInfo } from '../src/engine.js'
import batch from '../training/adaption-sample.json' with { type: 'json' }
import heldout from '../training/adaption-heldout.json' with { type: 'json' }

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
  assert.equal(matches, 24, 'Expected v3 classifier to agree on all 24 discovery rows')
})

// Held-out adversarial batch generated independently via Adaption (gemma-4-31b-it).
// Rows 8, 9, and 12 state one-sided age caps so the parser must hold them for review.
const heldoutRanges = [
  [350, 500],
  [320, 400],
  [421, 500],
  [300, 400],
  [380, 500],
  [340, 400],
  [18, 25],
  null,
  null,
  [17, 24],
  [18, 26],
  null,
]
test('Adaption held-out adversarial batch generalizes without unsafe extraction', () => {
  assert.equal(heldout.rows.length, 24)
  let matches = 0
  heldout.rows.forEach(([policy, label], index) => {
    if (Number(classify(policy) >= modelInfo.threshold) === label) matches++
    const kind = index % 12 < 6 ? 'grade' : 'age'
    const result = readRule({ policy, kind })
    const expected = heldoutRanges[index]
    if (!expected) return assert.ok(result.problem, policy)
    assert.deepEqual([result.lo, result.hi], expected, policy)
    assert.ok(policy.includes(result.quote))
  })
  assert.equal(matches, 24, 'Expected v3 classifier to agree on all 24 held-out adversarial rows')
})

test('Historical ages cannot replace or override the current rule', () => {
  const previous = rows[21][0]
  const current = rows[9][0]
  assert.ok(classify(previous) < modelInfo.threshold, 'v3 classifier itself rejects historical phrasing')
  for (const policy of [previous + ' ' + current, current + ' ' + previous]) {
    const r = readRule({ policy, kind: 'age' })
    assert.deepEqual([r.lo, r.hi], [18, 26])
    assert.deepEqual(r.ignored, [previous.slice(0, -1)])
    assert.equal(r.quote, current.slice(0, -1))
  }
})
