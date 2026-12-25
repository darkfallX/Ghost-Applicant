import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classify, readRule, validate, samples, parseTag, parseMessage, cohort } from '../src/engine.js'
const parse = (policy, kind = 'grade') => readRule({ policy, kind })
test('classifies requirements and preferences differently', () => {
  assert.ok(classify('Applicants need a minimum GPA of 3.3 out of 5.') > 0.55)
  assert.ok(classify('Last year the average CGPA was 4.52.') < 0.55)
})
test('the four demos produce interpretable, valid fields', () => {
  const limits = [
    [350, 500],
    [18, 30],
    [350, 400],
    [350, 500],
  ]
  samples.slice(0, 4).forEach((d, i) => {
    const r = readRule(d)
    assert.deepEqual([r.lo, r.hi], limits[i])
    assert.equal(validate(d, r), '')
    assert.ok(d.policy.includes(r.quote))
  })
})
test('does not confuse statistics and required grades', () => {
  const r = parse(
    'A median GPA of 3.89 was recorded. Candidates need a minimum GPA of 3.30 out of 4.00.',
  )
  assert.equal(r.lo, 330)
  assert.equal(r.hi, 400)
})
test('exclusive thresholds adjust the first legal value', () => {
  assert.equal(parse('Applicants must have a GPA above 3.50 out of 5.00.').lo, 351)
  assert.equal(parse('Applicants must be over 18 and no older than 30 years.', 'age').lo, 19)
  assert.equal(parse('Students must be at least 18 and under 30 years old.', 'age').hi, 29)
})
test('pause on missing, conditional, contradictory and non-binding rules', () => {
  for (const s of [
    '',
    'A high GPA is preferred.',
    'Minimum GPA 3.20.',
    'Minimum CGPA 4.00 out of 3.00.',
    'Minimum CGPA 3.00 out of 5.00. Minimum CGPA 3.50 out of 5.00.',
    'Applicants need a minimum GPA of 3.20 out of 4.00 unless exempt.',
    'We prefer a GPA of at least 3.20 on a 5.00 scale.',
  ])
    assert.ok(parse(s).problem, s)
})
test('reject invalid settings or a personal value outside the published range', () => {
  const d = samples[0]
  for (const v of [
    { min: '5' },
    { max: '' },
    { step: '0' },
    { min: '-1' },
    { mark: '3.09' },
    { mark: '4.721' },
    { step: '0.001' },
  ])
    assert.ok(validate({ ...d, ...v }, readRule(d)))
})
test('cohort pins the requested value while retaining sorted unique endpoints', () => {
  for (let lo = 30; lo <= 300; lo += 7)
    for (let v = lo; v <= 300; v++) {
      const a = cohort({ lo, hi: 300, kind: 'grade', unit: 100 }, String(v / 100))
      assert.equal(a.length, Math.min(50, 301 - lo))
      assert.equal(a[0], (lo / 100).toFixed(2))
      assert.equal(a.at(-1), '3.00')
      assert.ok(a.includes((v / 100).toFixed(2)))
      assert.ok(a.every((n, i) => !i || +n > +a[i - 1]))
    }
})
test('only read the requested numeric attributes', () => {
  assert.deepEqual(parseTag('<input min="3.00" type="number" name="result" step=".01" max="5" />'), {
    min: '3.00',
    max: '5',
    step: '0.01',
  })
  assert.deepEqual(parseTag('<input type="number" min="18" max="22" />'), {
    min: '18',
    max: '22',
    step: '1',
  })
  assert.deepEqual(parseTag('<input type=number min=3 max=4 step=0.01>'), {
    min: '3',
    max: '4',
    step: '0.01',
  })
  assert.equal(parseTag('<textarea></textarea>'), null)
  assert.equal(parseTag('<input type="number" min="3" max="5"><script>bad()</script>'), null)
})
test('native error messages supply only the limits they mention', () => {
  assert.deepEqual(parseMessage('Value must be less than or equal to 4.'), { max: '4' })
  assert.deepEqual(parseMessage('Value must be greater than or equal to 18.'), { min: '18' })
  assert.deepEqual(parseMessage('GPA must be between 1.0 and 4.0.'), { min: '1.0', max: '4.0' })
  assert.deepEqual(
    parseMessage('Please enter a valid value. The two nearest valid values are 3.9 and 4.'),
    { step: '0.1' },
  )
  assert.deepEqual(
    parseMessage('Please select a valid value. The two nearest valid values are 3 and 4.'),
    { step: '1' },
  )
  assert.deepEqual(parseMessage('Value must be in increments of 0.05.'), { step: '0.05' })
  assert.equal(parseMessage('Invalid input'), null)
  assert.equal(parseMessage('The value must be less than or equal to -1'), null)
})
test('real-world multi-sentence notices, bullet lists, plus notation and partial HTML tags work', () => {
  const multi = parse(
    '• Applicants must have a minimum CGPA of 3.50 on a 5.00 scale.\n• If selected, awardees receive a monthly stipend.\n• Incomplete submissions are ineligible.',
  )
  assert.equal(multi.lo, 350)
  assert.equal(multi.hi, 500)
  assert.equal(multi.quote, 'Applicants must have a minimum CGPA of 3.50 on a 5.00 scale')

  const plus = parse('Candidates need a 3.50+ CGPA on a 5.00 scale.')
  assert.equal(plus.lo, 350)
  assert.equal(plus.hi, 500)

  assert.ok(
    parse('Applicants must have a minimum CGPA of 3.50 on a 5.00 scale. Equivalent scales are accepted.')
      .problem,
  )
  assert.deepEqual(parseTag('<input type="number" max="4" step="0.01">'), {
    max: '4',
    step: '0.01',
  })
  assert.deepEqual(parseTag('<input type="number" min="3.50" max="5" step="any">'), {
    min: '3.50',
    max: '5',
    step: 'any',
  })
  assert.equal(validate({ ...samples[0], step: 'any' }, readRule(samples[0])), '')
})
