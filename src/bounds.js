// Only a scale explicitly attached to the second number (or an introductory
// scale) gives that number a meaning. "On 4 May" is a date.
export function gradeBounds(line, nums) {
  const prefix = /^on (?:a |the )?#(?:[- ]point)? scale,? /.test(line)
  const suffix =
    /#.*(?:out of |\/ *|on (?:a |the )?scale of |on (?:a |the )?(?=#(?:[- ]point)? scale\b)|(?=#[- ]point scale\b))#/.test(
      line,
    )
  if (nums.length !== 2 || !(prefix || suffix))
    return { problem: 'Include the minimum and scale together, e.g. “Minimum GPA of 3.50 out of 5.00.”' }
  const [cutoff, hi] = prefix ? [nums[1], nums[0]] : nums
  const clause = prefix ? line.slice(line.indexOf('scale') + 5) : line
  const inclusive =
    /\b(?:minimum|min|at least|no (?:less|lower) than|not (?:less|lower) than|at or above|or (?:above|higher|more|better)|and above)\b|>=|≥/.test(
      clause,
    )
  const exclusive =
    /(?:\b(?:more than|higher than|greater than|above|over|exceed(?:s|ing)?)|>(?!=))\s*(?:a )?#/.test(
      clause.replace(/\b(?:at or|or|and) above/g, ''),
    )
  const other =
    /\b(?:below|under|maximum|at most|less than|lower than|not above|no more than|up to|exactly)\b|[<≤]/.test(
      clause.replace(/\b(?:no|not) (?:less|lower) than/g, ''),
    )
  if (!hi || hi > 1000 || other || inclusive === exclusive)
    return { problem: 'Check the comparison. Use “at least” or “above” for a grade threshold.' }
  return { lo: cutoff + Number(exclusive), hi, exclusive }
}

// Parse each inequality separately. "No more than 25" applies to the
// upper limit alone. Never use a credit count as an age.
export function ageBounds(line, nums) {
  const problem = 'Include both age limits in whole years, e.g. “Applicants must be aged 18 to 30.”'
  if (
    nums.length !== 2 ||
    nums.some((x) => x > 120) ||
    /\b(?:months?|weeks?|days?|credits?|experience|service|schooling|employment|study|before|after|birth|exclusive|excluding)\b/.test(
      line,
    )
  )
    return { problem }
  const [a, b] = nums
  const [before, between] = line.split('#').map((s) => s.trim())
  const first = before.replace(/\b(?:no|not) (?:less|younger) than$/, 'at least')
  const second = between.replace(/\b(?:no|not) (?:more than|older than|over)$/, 'at most')
  const exclusive = /(?:\b(?:over|above|older than|more than|greater than)|(?<![<=>])>)$/.test(first)
  const upperExclusive = /(?:\b(?:under|below|less than|younger than)|<)$/.test(second)
  const lower = exclusive || /(?:\b(?:at least|minimum age of|reached|attained)|>=|≥)$/.test(first)
  const upper =
    /^(?:years?(?: old| of age)? )?(?:and|but|to) (?:under|below|less than|younger than|at most|not exceed(?:ing)?|[<≤]=?)$/.test(
      second,
    )
  const simple = /^(?:to|through)$/.test(second) || (/\bbetween$/.test(first) && second === 'and')
  if (
    /\b(?:not (?:over|above|older than)|under|below|younger than|at most|no more than)\b|[<≤]/.test(
      first,
    ) ||
    !(lower ? upper || second === 'to' : simple)
  )
    return { problem }
  return { lo: a + Number(exclusive), hi: b - Number(upperExclusive), exclusive, upperExclusive }
}
