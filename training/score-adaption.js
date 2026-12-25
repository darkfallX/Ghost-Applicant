import { readFileSync } from 'node:fs'
import * as engine from '../src/engine.js'

const { classify } = engine
const threshold = engine.modelInfo?.threshold ?? 0.55
const filename = process.argv[2] || 'test-results/adaption-candidates.json'
const { rows, platform, model } = JSON.parse(readFileSync(filename, 'utf8'))
if (platform !== 'Adaption' || !Array.isArray(rows) || !rows.length)
  throw new Error('Expected an Adaption candidate batch')
let agreement = 0
for (const [text, label] of rows) {
  if (typeof text !== 'string' || ![1, 0].includes(label)) throw new Error('Invalid example')
  const score = classify(text)
  const same = Number(score >= threshold) === label
  if (same) agreement++
  console.log(same ? '  ' : '?!', score.toFixed(3), label ? 'rule' : 'context', text)
}
console.log(model, agreement, 'of', rows.length, 'labels agree with the offline classifier.')
console.log('Check every label before interpreting disagreements. Agreement is not accuracy.')
