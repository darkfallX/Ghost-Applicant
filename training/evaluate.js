import { classify } from '../src/engine.js'
export const evaluation = [
  ['The grant requires a CGPA of at least 3.20 out of 5.', 1],
  ['International students must be between 20 and 25 years of age.', 1],
  ['For admission, a GPA greater than 3.12 on a 4.0 scale is mandatory.', 1],
  ['A minimum CGPA of 3.23 out of 5 is needed.', 1],
  ['Students aged 17 to 28 years qualify.', 1],
  ['The age bracket is 19 to 35 inclusive.', 1],
  ['You must be 21 to 26 years old.', 1],
  ['Applicants must maintain at least 3.42 GPA out of 4.00.', 1],
  ['A CGPA of 4.10 or higher is required on a 5-point scale.', 1],
  ['Only scholars with a GPA above 3.2 out of 4 may enter.', 1],
  ['This year, 21 students received grants.', 0],
  ['An average GPA of 4.25 was recorded last season.', 0],
  ['One alumnus was 28 years old.', 0],
  ['Students who scored above 3.80 are encouraged to apply.', 0],
  ['Last year 62% of students were under 23.', 0],
  ['The 2026 programme has 18 available places.', 0],
  ['We welcome candidates of every age.', 0],
  ['Our best applicant had a 5.0 GPA.', 0],
  ['A CGPA of 3.80 or above is preferred, not required.', 0],
  ['Recent recipients typically had a GPA of 3.9.', 0],
]
let misses = 0
for (const [phrase, label] of evaluation) {
  const score = classify(phrase)
  if (Number(score >= 0.55) !== label) {
    console.log('Miss', score.toFixed(3), phrase)
    misses++
  }
}
console.log(
  'Classifier only:',
  evaluation.length - misses,
  '/',
  evaluation.length,
  'on a synthetic development set.',
)
