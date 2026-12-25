import { display, fieldName, describe } from './engine.js'

export const reportKey = 'ghost-applicant.saved.v2'
export function range(r) {
  return (
    display(r.lo / r.unit, r.kind) +
    ' to ' +
    display(r.hi / r.unit, r.kind) +
    (r.kind === 'age' ? ' years' : '')
  )
}
export const blocked = (rows) => rows.filter((x) => !x.pass).length
export function fixSnippet(proposed) {
  return `<input type="number" min="${proposed.min}" max="${proposed.max}" step="${proposed.step}">`
}
export function identifier(d) {
  return d.id === 'custom' ? 'Custom ' + fieldName(d) + ' check' : d.title + ' example'
}
export function letter(entry) {
  const { d, r, sim } = entry
  const issue =
    sim.before.find((x) => !x.pass && d.mark !== '' && +x.value === +d.mark) ||
    sim.before.find((x) => !x.pass)
  if (!issue) return 'No blocked values were found in this sample.'
  return [
    'Hello scholarship team,',
    '',
    'The published requirement says “' +
      r.quote +
      '”. I read this as ' +
      fieldName(d) +
      ' values from ' +
      range(r) +
      '.',
    'In a local copy of the field, ' +
      issue.value +
      ' was blocked. ' +
      describe(issue, d) +
      ' Could you confirm the correct way to enter this value and review the field settings?',
    '',
    'Thank you.',
  ].join('\n')
}
export function reportText(entry) {
  const { d, r, sim, fixed, stamp } = entry
  const limits = (x) => 'minimum ' + x.min + ', maximum ' + x.max + ', increment ' + x.step
  return [
    'GHOST APPLICANT   /   ' + identifier(d),
    new Date(stamp).toISOString(),
    '',
    'Source text',
    d.policy,
    '',
    'Local model selection',
    '“' + r.quote + '”',
    'Tested rule: ' +
      fieldName(d) +
      ' ' +
      range(r) +
      (r.kind === 'grade' ? ' in hundredths.' : ' in whole years.'),
    d.mark !== '' ? 'Highlighted value: ' + d.mark : 'No value highlighted.',
    '',
    'Original field: ' + limits(d),
    blocked(sim.before) + ' blocked of ' + sim.before.length + ' displayed values.',
    blocked(sim.full) + ' blocked of ' + sim.full.length + ' values across the full range.',
    ...(d.note ? [d.note] : []),
    ...(fixed
      ? [
          'Proposed local field: ' + limits(sim.proposed),
          'Suggested HTML field: ' + fixSnippet(sim.proposed),
          blocked(sim.rerun) + ' blocked after replay across the full range.',
          'Controls outside the permitted range after the fix: ' +
            sim.guards.map((g) => g.value + ' ' + g.reason).join(', '),
        ]
      : blocked(sim.full) > 0
        ? ['Suggested HTML field: ' + fixSnippet(sim.proposed)]
        : []),
    '',
    'Field checks',
    'Value | Original' + (fixed ? ' | Preview' : ''),
    ...sim.full.map((item, i) =>
      [item.value, item.reason, ...(fixed ? [sim.rerun[i].reason] : [])].join(' | '),
    ),
    '',
    'Message for the provider',
    letter(entry),
    '',
    'Local simulation of a single browser number field. These are synthetic test values. A passing value does not establish scholarship eligibility. No portal was contacted. No actual form has been changed.',
  ].join('\n')
}
export function exportReport(entry) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([reportText(entry)], { type: 'text/plain;charset=utf-8' }))
  a.download = 'Ghost-Applicant-' + fieldName(entry.d) + '-' + entry.stamp + '.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export function readSaved() {
  try {
    const entries = JSON.parse(localStorage.getItem(reportKey) || '[]')
    return entries.filter((e) => e?.sim?.before?.length && e?.d && e?.r && e.stamp)
  } catch {
    return []
  }
}
