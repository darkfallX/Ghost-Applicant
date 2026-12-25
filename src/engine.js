import model from './clause-model.json' with { type: 'json' }

export const samples = [
  {
    id: 'ng',
    title: 'Nigeria · CGPA',
    code: 'NG',
    kind: 'grade',
    mark: '4.72',
    min: '3.50',
    max: '4.00',
    step: '0.01',
    policy:
      'Applicants must have a minimum CGPA of 3.50 on a 5.00 scale. Enter your exact CGPA to two decimal places.',
  },
  {
    id: 'age',
    title: 'Age limit',
    code: 'NG',
    kind: 'age',
    mark: '18',
    min: '19',
    max: '30',
    step: '1',
    policy: 'Applicants must be at least 18 and no older than 30 years. Enter your age in whole years.',
  },
  {
    id: 'gh',
    title: 'Ghana · GPA',
    code: 'GH',
    kind: 'grade',
    mark: '3.99',
    min: '3.50',
    max: '4.00',
    step: '0.1',
    policy:
      'Applicants need a GPA of at least 3.50 on a 4.00 scale. Report your result to two decimal places.',
  },
  {
    id: 'ok',
    title: 'Matching limits',
    code: 'NG',
    kind: 'grade',
    mark: '4.72',
    min: '3.50',
    max: '5.00',
    step: '0.01',
    policy:
      'Last year’s average CGPA was 4.80. Applicants need a minimum CGPA of 3.50 out of 5.00. Use two decimal places.',
  },
  {
    id: 'custom',
    title: 'Blank check',
    code: '',
    kind: 'grade',
    mark: '',
    min: '',
    max: '',
    step: '',
    policy: '',
  },
]

export function classify(text) {
  const words =
    text
      .toLowerCase()
      .replace(/\d+(\.\d+)?/g, ' num ')
      .replace(/\b(?:cgpa|(?:cumulative )?grade point average)\b/g, 'gpa')
      .replace(/>=|≥/g, ' at least ')
      .replace(/<=|≤/g, ' at most ')
      .replace(/>/g, ' above ')
      .replace(/</g, ' below ')
      .match(/[a-z]+/g) || []
  const terms = new Set(words)
  for (let i = 1; i < words.length; i++) {
    terms.add(words[i - 1] + ' ' + words[i])
    if (i > 1) terms.add(words.slice(i - 2, i + 1).join(' '))
  }
  let score = model.bias
  for (const term of terms) if (Object.hasOwn(model.weights, term)) score += model.weights[term]
  return 1 / (1 + Math.exp(-score))
}

const unresolved = (problem) => ({ problem })
const digits = (v) => /^\d{1,3}(?:\.\d{1,2})?$/.test(v)
export const display = (n, kind) => (kind === 'age' ? String(n) : n.toFixed(2))
export const fieldName = (d) => (d.kind === 'age' ? 'Age' : /\bcgpa\b/i.test(d.policy) ? 'CGPA' : 'GPA')

export function readRule({ policy, kind }) {
  const age = kind === 'age'
  const subject = age
    ? /\b(?:age|aged|ages|older|younger|years? old|years? of age|must be (?:over|under|at least|between))\b/i
    : /\bc?gpa\b/i
  if (!policy.trim()) return unresolved('Paste the published requirement first.')
  const sentences = policy
    .trim()
    .split(/(?<!\d)\.|\.(?!\d)|[!?\n;]/)
    .map((s) => s.trim())
    .filter(Boolean)
  const related = sentences.filter((s) => subject.test(s) && /\d/.test(s))
  if (/\b(?:unless|exempt|except|or equivalent|waiver|waived)\b/i.test(policy))
    return unresolved('Exceptions need human review. Isolate one unconditional rule.')
  const candidates = related.filter(
    (s) =>
      classify(s) >= 0.55 &&
      !/prefer|recommended|typically|usually|average|median|encouraged|optional|not required|no minimum|no maximum|desirable|last year|example/i.test(
        s,
      ),
  )
  if (!candidates.length)
    return unresolved(
      age
        ? 'Give an age range, e.g. “Applicants must be aged 18 to 30.”'
        : 'Include one required GPA, e.g. “Minimum CGPA of 3.50 on a 5.00 scale.”',
    )
  if (candidates.length !== 1)
    return unresolved('Multiple rules found. Isolate one requirement to test at a time.')
  const quote = candidates[0]
  if (
    /\b(?:unless|except|either|exempt|not eligible|waived|equivalent|if)\b|\bor\s+\d|\d,\d|%/i.test(
      quote,
    )
  )
    return unresolved('This condition needs human review. Isolate one numeric rule without exceptions.')
  const line = quote.toLowerCase().replace(/(\d)\s*[–—-]\s*(?=\d)/g, '$1 to ')
  const values = line.match(/\d+(?:\.\d+)?/g) || []
  const unit = age ? 1 : 100
  if (values.some((v) => !digits(v) || (age && v.includes('.'))))
    return unresolved('Use whole years or grades with up to two decimal places.')
  const nums = values.map((v) => Math.round(Number(v) * unit))
  const exclusive =
    /\b(?:more than|higher than|greater than|older than|above|over|exceeds?)\s+(?:a\s+)?\d|>\s*\d/.test(
      line.replace(/(?:not |no )older than/g, ''),
    )
  let lo, hi
  if (age) {
    if (nums.length !== 2 || !/\b(?:and|to|through)\b/.test(line))
      return unresolved(
        'Include both age limits in one sentence, for example “Applicants must be aged 18 to 30.”',
      )
    if (/\b(?:under|below|younger than|less than)\s*\d/.test(line.split(values[0]).slice(1).join(' '))) {
      hi = nums[1] - 1
    } else hi = nums[1]
    lo = nums[0] + Number(exclusive)
    if (hi > 120 || /\d\s+and\s+(?:above|over)\b/.test(line))
      return unresolved('Check the age range and use whole years.')
  } else {
    if (/\b(?:less than|below|maximum gpa|maximum cgpa|under)\b/.test(line.replace(/no less than/g, '')))
      return unresolved('Use a minimum grade and its scale. This comparison needs review.')
    const scale = line.match(
      /(?:out of|\/|on (?:a |the )?)(\s*\d+(?:\.\d+)?)\s*(?:[- ]?point\s*)?(?:scale)?/,
    )
    if (
      !scale ||
      nums.length !== 2 ||
      nums[1] !== Math.round(Number(scale[1]) * unit) ||
      nums[1] > 1000 ||
      nums[1] <= 0
    )
      return unresolved(
        'Include the minimum and scale together, e.g. “Minimum GPA of 3.50 out of 5.00.”',
      )
    if (/(?:one|three|[134]) decimal|round (?:up|down)|whole numbers/i.test(policy))
      return unresolved('The grade checker models hundredths only. Check the requested precision.')
    if (
      !/\b(?:minimum|at least|required|greater than|more than|higher than|over|above|no less than|or higher|or better)\b|>=?|≥/.test(
        line,
      )
    )
      return unresolved('Check the comparison. Use “at least” or “above” for a grade threshold.')
    lo = nums[0] + Number(exclusive)
    hi = nums[1]
  }
  if (lo > hi) return unresolved('The minimum exceeds the upper limit. Check the source wording.')
  return { lo, hi, unit, quote, kind, confidence: classify(quote), exclusive }
}

export function validate(d, r) {
  if (r.problem) return r.problem
  for (const key of ['min', 'max', 'step', 'mark']) {
    if (key === 'mark' && !d.mark) continue
    if (!digits(d[key]) || (r.unit === 1 && !/^\d+$/.test(d[key])))
      return (
        'Enter ' +
        (r.unit === 1 ? 'whole years' : 'numbers with up to two decimal places') +
        ' in the form fields.'
      )
  }
  if (+d.min > +d.max) return 'The form minimum cannot exceed its maximum.'
  if (+d.step <= 0) return 'The allowed increment must be greater than zero.'
  if (d.mark !== '' && (+d.mark * r.unit < r.lo - 1e-6 || +d.mark * r.unit > r.hi + 1e-6))
    return 'Your value is outside the published range. Check the wording, or clear your value to simulate the full range.'
  return ''
}

// Uniform coverage includes both ends. Pin the student's value without
// counting a duplicate or quietly dropping an endpoint.
export function cohort(rule, mark) {
  if (rule.problem) return []
  const { lo, hi, unit } = rule
  const size = Math.min(50, hi - lo + 1)
  const values = Array.from(
    { length: size },
    (_, i) => lo + Math.round(((hi - lo) * i) / Math.max(1, size - 1)),
  )
  const pin = Math.round(Number(mark) * unit)
  if (mark !== '' && pin > lo && pin < hi && !values.includes(pin)) {
    const ix = values.findIndex((v) => v > pin)
    values[ix === size - 1 ? ix - 1 : ix] = pin
  }
  return values.map((v) => display(v / unit, rule.kind))
}

export function testField(settings, values) {
  const field = document.createElement('input')
  field.type = 'number'
  for (const attr of ['min', 'max', 'step']) field[attr] = settings[attr]
  return values.map((value) => {
    field.value = value
    const pass = field.checkValidity()
    const reason = pass
      ? 'Accepted'
      : field.validity.rangeOverflow
        ? 'Above maximum'
        : field.validity.rangeUnderflow
          ? 'Below minimum'
          : field.validity.stepMismatch
            ? 'Step mismatch'
            : 'Invalid value'
    return { value, pass, reason }
  })
}

export function simulate(d, rule) {
  const values = cohort(rule, d.mark)
  const { lo, hi, unit, kind } = rule
  const permitted = Array.from({ length: hi - lo + 1 }, (_, i) => display((lo + i) / unit, kind))
  const controls = [lo - 1, hi + 1].map((v) => display(v / unit, kind))
  const proposed = {
    min: display(lo / unit, kind),
    max: display(hi / unit, kind),
    step: String(1 / unit),
  }
  const full = testField(d, permitted)
  const rerun = testField(proposed, permitted)
  const guards = testField(proposed, controls)
  // Guarantee each outcome present in the complete sweep appears in
  // the display, even if a single exceptional value fell between samples.
  const getIndex = (value) => Math.round(Number(value) * unit) - lo
  for (const state of [true, false]) {
    const example = full.find((item) => item.pass === state)
    if (example && !values.some((v) => full[getIndex(v)].pass === state)) {
      const i = values.findIndex((v, k) => k > 0 && k < values.length - 1 && +v !== +d.mark)
      if (i > 0) {
        values[i] = example.value
        values.sort((a, b) => Number(a) - Number(b))
      }
    }
  }
  const before = values.map((value) => full[getIndex(value)])
  const after = values.map((value) => rerun[getIndex(value)])
  return { before, after, proposed, full, rerun, guards }
}

export function describe(item, settings) {
  if (!item) return ''
  return (
    {
      'Above maximum': item.value + ' exceeds the form maximum of ' + settings.max + '.',
      'Below minimum': item.value + ' is below the form minimum of ' + settings.min + '.',
      'Step mismatch':
        item.value + ' falls between increments of ' + settings.step + ' from ' + settings.min + '.',
      Accepted: 'The field accepts ' + item.value + ' within the published range.',
    }[item.reason] || 'This field rejected the value.'
  )
}

export function parseTag(raw) {
  const tag = raw.trim()
  if (!/^<input\s+[^<>]*>$/i.test(tag)) return null
  const pairs = Array.from(tag.matchAll(/\s([a-z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]+))/gi))
  const attrs = Object.fromEntries(pairs.map(([, k, a, b, c]) => [k.toLowerCase(), a ?? b ?? c]))
  for (const k of ['min', 'max', 'step']) if (attrs[k]?.startsWith('.')) attrs[k] = '0' + attrs[k]
  if (
    attrs.type?.toLowerCase() !== 'number' ||
    !digits(attrs.min) ||
    !digits(attrs.max) ||
    !digits(attrs.step ?? '1')
  )
    return null
  return { min: attrs.min, max: attrs.max, step: attrs.step ?? '1' }
}

// An error message reveals a partial constraint. Do not guess the others.
export function parseMessage(text) {
  const msg = text.trim().toLowerCase()
  if (!msg || msg.length > 500 || /\d,\d|[-−]\d/.test(msg)) return null
  const m = msg.match(
    /(?:less than or equal to|cannot exceed|must not exceed|no more than|at most|maximum(?: allowed)?(?: value| cgpa| gpa| age)?(?: is| of)?|<=|≤)[:\s]*(\d+(?:\.\d+)?)/,
  )
  const n = msg.match(
    /(?:greater than or equal to|no less than|at least|minimum(?: allowed)?(?: value| cgpa| gpa| age)?(?: is| of)?|>=|≥)[:\s]*(\d+(?:\.\d+)?)/,
  )
  if (
    (m || n) &&
    (!m || digits(m[1])) &&
    (!n || digits(n[1])) &&
    (msg.match(/\d+(?:\.\d+)?/g) || []).length === Number(!!m) + Number(!!n)
  )
    return { ...(n ? { min: n[1] } : {}), ...(m ? { max: m[1] } : {}) }
  const range = msg.match(
    /(?:must be|should be|allowed range is) between (\d+(?:\.\d+)?) and (\d+(?:\.\d+)?)/,
  )
  if (range && digits(range[1]) && digits(range[2])) return { min: range[1], max: range[2] }
  return null
}
