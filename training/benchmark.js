import development from './scenarios.json' with { type: 'json' }
import challenge from './challenge.json' with { type: 'json' }
import { readRule } from '../src/engine.js'

const scenarios = process.argv.includes('--challenge') ? challenge : development
const summary = { cases: scenarios.length, exact: 0, reviewed: 0, missed: 0, unsafe: 0 }
for (const [kind, policy, lo, hi] of scenarios) {
  const result = readRule({ kind, policy })
  if (result.problem) {
    if (lo === undefined) summary.reviewed++
    else summary.missed++
  } else if (lo === result.lo && hi === result.hi && result.quote && policy.includes(result.quote)) {
    summary.exact++
  } else summary.unsafe++
  if (
    process.argv.includes('--details') &&
    (result.problem ? lo !== undefined : lo !== result.lo || hi !== result.hi)
  )
    console.log(policy, result.problem || [result.lo, result.hi])
}
console.log(JSON.stringify({ ...summary, correct: summary.exact + summary.reviewed }))
if (process.argv.includes('--check') && (summary.unsafe || summary.missed > 2)) process.exitCode = 1
