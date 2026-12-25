import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowLeft,
  ArrowDownToLine,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Copy,
  FileText,
  Ghost as Spirit,
  Info,
  LockKeyhole,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  TriangleAlert,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import mark from './mark.svg?inline'
import campus from './campus.png'
import Ghost from './Ghost'
import {
  samples,
  classify,
  modelInfo,
  readRule,
  validate,
  cohort,
  simulate,
  display,
  fieldName,
  describe,
  parseTag,
  parseMessage,
} from './engine'
import {
  range,
  blocked,
  fixSnippet,
  readSaved,
  letter,
  identifier,
  reportKey,
  exportReport,
} from './reports'
import './style.css'

function Dialog({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    const modal = ref.current
    const prev = document.activeElement
    modal.showModal()
    return () => {
      modal.close()
      prev?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <header>
          <h2 id="dialog-title">{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={21} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

function Setup({ d, r, error, busy, update, choose, open, run, reset, entry }) {
  const name = fieldName(d)
  return (
    <form className="panel setup" onSubmit={run} noValidate>
      <div className="heading">
        <h2>
          <SlidersHorizontal /> Test setup
        </h2>
        <button className="link reset" type="button" onClick={reset}>
          <RotateCcw /> Reset
        </button>
      </div>
      <div className="selector">
        {d.code ? <span className={'flag ' + d.code} aria-hidden="true" /> : <FileText />}
        <span>{identifier(d)}</span>
        <ChevronDown />
        <select aria-label="Scholarship example" value={d.id} onChange={(e) => choose(e.target.value)}>
          {samples.map((s) => (
            <option value={s.id} key={s.id}>
              {s.id === 'custom' ? 'Custom rule' : s.title + ' example'}
            </option>
          ))}
        </select>
      </div>
      <div className="pair">
        <label htmlFor="notice">Scholarship requirement</label>
        {d.id === 'custom' && (
          <select
            className="kind"
            aria-label="Rule type"
            value={d.kind}
            onChange={(e) => update({ kind: e.target.value, mark: '' })}
          >
            <option value="grade">GPA</option>
            <option value="age">Age</option>
          </select>
        )}
      </div>
      <textarea
        id="notice"
        value={d.policy}
        onChange={(e) => update({ policy: e.target.value })}
        maxLength={1800}
        spellCheck={false}
        placeholder={
          d.kind === 'age'
            ? 'Applicants must be aged 18 to 30.'
            : 'Paste a rule with the minimum GPA and scale.'
        }
      />
      <button
        type="button"
        className={'readout ' + (r.problem ? 'uncertain' : '')}
        onClick={() => open('read')}
      >
        <Sparkles />
        {r.problem ? 'Review requirement' : 'Local AI · ' + name + ' ' + range(r)}
        <Info />
      </button>
      <div className="pair controls">
        <div className="label">Application field</div>
        <button type="button" className="link" onClick={() => open('import')}>
          <ClipboardCheck /> Paste error or HTML
        </button>
      </div>
      <div className="fields">
        {[
          ['min', 'Minimum'],
          ['max', 'Maximum'],
          ['step', 'Step'],
          ['mark', 'Your ' + (d.kind === 'age' ? 'age' : name)],
        ].map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type="text"
              autoComplete="off"
              inputMode={d.kind === 'age' ? 'numeric' : 'decimal'}
              value={d[key]}
              placeholder={key === 'mark' ? 'Optional' : '—'}
              aria-invalid={!!error && !d[key] && key !== 'mark'}
              onChange={(e) => update({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {d.note && <p className="importnote">{d.note}</p>}
      {error && (
        <p className="error" role="alert">
          <TriangleAlert />
          {error}
        </p>
      )}
      <button className="primary run" type="submit" disabled={busy}>
        {busy ? <RefreshCw className="spin" /> : <Play fill="currentColor" />}
        {busy ? 'Testing values…' : 'Run simulation'}
      </button>
      {entry && blocked(entry.sim.before) > 0 && (
        <div className="patch">
          <span>{entry.fixed ? 'Local preview' : 'Proposed fix'}</span>
          <strong>
            {['min', 'max', 'step']
              .filter((k) =>
                String(d[k]).trim().toLowerCase() === 'any'
                  ? d[k] !== entry.sim.proposed[k]
                  : +d[k] !== +entry.sim.proposed[k],
              )
              .map(
                (k) =>
                  ({ min: 'Minimum', max: 'Maximum', step: 'Step' })[k] +
                  ' ' +
                  d[k] +
                  ' to ' +
                  entry.sim.proposed[k],
              )
              .join(' · ')}
          </strong>
        </div>
      )}
    </form>
  )
}

function Simulation({ d, r, entry, busy, active, select, open, replay, save, saved, resultRef }) {
  const { sim, fixed } = entry || {}
  const items = sim ? (fixed ? sim.after : sim.before) : cohort(r, d.mark).map((value) => ({ value }))
  const count = items.length
  const sweep = sim ? (fixed ? sim.rerun : sim.full) : []
  const rejected = blocked(sweep)
  const item = items[active]
  const marked = d.mark !== '' && item && +item.value === +d.mark
  const limits = fixed ? sim.proposed : d
  const hasFix = sim && blocked(sim.before) > 0
  const [hover, setHover] = useState(-1)
  const meta = busy
    ? 'Running'
    : sim
      ? fixed
        ? 'Fix preview'
        : rejected
          ? 'Issues found'
          : 'All passed'
      : r.problem
        ? 'Needs input'
        : 'Ready to run'
  const state = busy ? 'testing' : sim ? (rejected ? 'bad' : 'good') : ''
  const [page, setPage] = useState(0)
  const focusRef = useRef(null)
  useEffect(() => {
    setPage(Math.max(0, Math.floor(active / 25)))
    setHover(-1)
  }, [active, sim, fixed, d])
  function arrow(e, i) {
    const cols = window.matchMedia('(max-width:540px)').matches ? 5 : 10
    const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]
    if (!offset) return
    e.preventDefault()
    const next = Math.min(count - 1, Math.max(0, i + offset))
    select(next)
    requestAnimationFrame(() => focusRef.current?.children[next]?.focus({ preventScroll: true }))
  }
  return (
    <section
      className={'panel simulation ' + state}
      ref={resultRef}
      tabIndex="-1"
      aria-label="Applicant simulation"
    >
      <div className="heading">
        <h2>
          <Spirit /> Applicant pool
        </h2>
        <span className="status" role="status">
          <b />
          {meta}
        </span>
      </div>
      <div className="board">
        {count ? (
          <div
            ref={focusRef}
            className={'cohort page' + page + (busy ? ' working' : '')}
            role="group"
            aria-label="Simulated applicants. Use the arrow keys to move between values."
          >
            {items.map(({ value, pass }, i) => {
              const mood = pass === undefined ? 'idle' : pass ? 'pass' : 'fail'
              return (
                <button
                  type="button"
                  aria-pressed={i === active}
                  className={'spot ' + (sim && i === active ? 'chosen' : '') + ' ' + mood}
                  key={value}
                  aria-label={
                    fieldName(d) +
                    ' ' +
                    value +
                    (sim ? (pass ? ', passed' : ', blocked') : '') +
                    (d.mark !== '' && +d.mark === +value ? ', your case' : '')
                  }
                  style={{ '--i': i }}
                  onKeyDown={(e) => arrow(e, i)}
                  tabIndex={i === active || (active < 0 && i === 0) ? 0 : -1}
                  onClick={() => select(i)}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(-1)}
                  onBlur={() => setHover(-1)}
                  onFocus={() => setHover(i)}
                >
                  <Ghost mood={mood} index={i} />
                  {hover === i && <span className="tip">{value}</span>}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="emptygrid">
            <Ghost />
            <strong>Add a requirement</strong>
            <span>Test cases will appear here.</span>
          </div>
        )}
        {count > 25 && (
          <div className="pagination">
            <button
              className="icon"
              aria-label="Previous applicants"
              disabled={!page}
              onClick={() => select(0)}
            >
              <ChevronLeft />
            </button>
            <span>
              {page ? '26–' + count : '1–25'} of {count}
            </span>
            <button
              className="icon"
              aria-label="Next applicants"
              disabled={!!page}
              onClick={() => select(25)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {sim && sweep.length > count && (
        <p className="sample-size">Showing {count} examples · Totals cover the full range</p>
      )}
      <div className="stats" aria-live="polite">
        <div>
          <span>
            <Users /> {sim ? 'Tested' : 'Examples'}
          </span>
          <strong>{sim ? sweep.length : count}</strong>
        </div>
        <div>
          <span>
            <CheckCircle2 /> Passed
          </span>
          <strong>{sim ? sweep.length - rejected : '–'}</strong>
        </div>
        <div>
          <span>
            <XCircle /> Blocked
          </span>
          <strong>{sim ? rejected : '–'}</strong>
        </div>
      </div>
      {!sim ? (
        <div className="idle-note">
          {item ? (
            <>
              <Ghost index={active} />
              <div>
                <strong>
                  {fieldName(d)} {item.value}
                  {marked ? ' · Your case' : ''}
                </strong>
                <p>Run the simulation to see if the field accepts this value.</p>
              </div>
            </>
          ) : (
            <>
              <Info />
              <p>
                {busy
                  ? 'Checking each synthetic value in your browser.'
                  : 'Each ghost represents a synthetic applicant. Select one to see its test value.'}
              </p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className={'finding ' + (item.pass ? 'success' : 'warning')} aria-live="polite">
            <Ghost index={active} mood={item.pass ? 'pass' : 'fail'} />
            <div>
              <strong>
                {marked ? 'Your ' + (d.kind === 'age' ? 'age' : fieldName(d)) : fieldName(d)} ·{' '}
                {item.value} {item.pass ? 'passed' : 'blocked'}
              </strong>
              <p>
                {describe(item, limits)} {fixed && !sim.before[active].pass && 'Previously blocked.'}
              </p>
            </div>
            <button className="icon" aria-label="Inspect case" onClick={() => open('case')}>
              <ChevronRight />
            </button>
          </div>
          <div className="actions">
            {hasFix && (
              <button className="primary" disabled={busy} onClick={replay}>
                {fixed ? <ArrowLeft /> : <RefreshCw />}
                {fixed ? 'Original' : 'Preview fix'}
              </button>
            )}
            <button className="outline" onClick={() => open('report')}>
              <FileText />
              Report
            </button>
            <button
              className="outline save"
              onClick={save}
              disabled={saved}
              aria-label={saved ? 'Report saved' : 'Save report'}
            >
              {saved ? <Check /> : <Bookmark />}
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </>
      )}
    </section>
  )
}

function PasteField({ apply, d }) {
  const [html, setHTML] = useState('')
  const [error, setError] = useState(false)
  const isTag = html.trim().startsWith('<')
  const attrs = isTag ? parseTag(html) : parseMessage(html)
  const labels = { min: 'Minimum', max: 'Maximum', step: 'Step' }
  const found = attrs
    ? Object.keys(attrs)
        .map((k) => labels[k] + ' ' + attrs[k])
        .join(' · ')
    : ''
  const rest = attrs
    ? Object.keys(labels)
        .filter((k) => !(k in attrs))
        .map((k) => labels[k].toLowerCase())
        .join(' and ')
    : ''
  const note = rest
    ? (isTag ? 'HTML shows ' : 'Error shows ') +
      found.toLowerCase() +
      '. Confirm the ' +
      rest +
      ' separately.'
    : ''
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (attrs) apply({ ...attrs, note })
        else setError(true)
      }}
    >
      <p>
        Paste a browser validation error (including step mismatches) or an HTML number input. Only its
        numeric limits are read locally.
      </p>
      <textarea
        aria-label="Error message or HTML"
        value={html}
        onChange={(e) => {
          setHTML(e.target.value)
          setError(false)
        }}
        placeholder="Value must be less than or equal to 4."
        maxLength={4000}
      />
      {attrs && (
        <div aria-live="polite">
          <h3>{found}</h3>
          {rest && <p>Check the {rest} yourself. Their current values will stay in place.</p>}
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {isTag
            ? 'Use a number input with numeric min, max, or step attributes. Step defaults to 1.'
            : 'No clear numeric limit found. Use a browser min/max/step message, or enter the settings manually.'}
        </p>
      )}
      <div className="actions">
        <button
          type="button"
          className="outline"
          onClick={() => {
            setHTML(
              d.kind === 'age'
                ? 'Value must be greater than or equal to 19.'
                : d.id === 'gh'
                  ? 'Please enter a valid value. The two nearest valid values are 3.9 and 4.'
                  : 'Value must be less than or equal to 4.',
            )
            setError(false)
          }}
        >
          Use sample
        </button>
        <button className="primary">Apply limits</button>
      </div>
    </form>
  )
}

function Report({ entry, save, saved }) {
  const { d, r, sim, fixed } = entry
  const [copied, setCopied] = useState('')
  const [copiedHtml, setCopiedHtml] = useState('')
  const hasIssue = blocked(sim.full) > 0
  const snippet = fixSnippet(sim.proposed)
  async function copy() {
    try {
      await navigator.clipboard.writeText(letter(entry))
      setCopied('Copied')
    } catch {
      setCopied('Select the message to copy it manually.')
    }
  }
  async function copyHtml() {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopiedHtml('Copied')
    } catch {
      setCopiedHtml('Select the tag to copy it manually.')
    }
  }
  return (
    <div className="report-layout">
      <div className="report-body">
        <p className="eyebrow">{identifier(d)}</p>
        <blockquote>“{r.quote}”</blockquote>
        <p>
          {fieldName(d)} {range(r)}. The grid shows {sim.before.length} cases. Across the full range,{' '}
          <strong>
            {blocked(sim.full)} of {sim.full.length} values
          </strong>{' '}
          were blocked. {fixed && blocked(sim.rerun) + ' blocked in the fix preview.'}
        </p>
        {fixed && (
          <p className="fine">
            Outside the range, {sim.guards.map((g) => g.value).join(' and ')}{' '}
            {sim.guards.every((g) => !g.pass) ? 'were both rejected in the preview.' : 'need review.'}
          </p>
        )}
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>Original</th>
                {fixed && <th>Preview</th>}
              </tr>
            </thead>
            <tbody>
              {['min', 'max', 'step'].map((k, i) => (
                <tr key={k}>
                  <td>{['Minimum', 'Maximum', 'Step'][i]}</td>
                  <td>{d[k]}</td>
                  {fixed && <td>{sim.proposed[k]}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasIssue && (
          <>
            <div className="pair snippet-head">
              <h3>Suggested HTML field</h3>
              <button type="button" className="link" onClick={copyHtml}>
                <Copy /> {copiedHtml || 'Copy HTML'}
              </button>
            </div>
            <div className="code-fix">
              <code>{snippet}</code>
            </div>
            <h3>Message for the provider</h3>
            <div className="message">{letter(entry)}</div>
            <button className="link" onClick={copy}>
              <Copy /> {copied || 'Copy message'}
            </button>
          </>
        )}
        <p className="fine">
          This checks one local number field. Synthetic values represent test cases, not people. Only the
          scholarship provider can confirm your eligibility.
        </p>
      </div>
      <div className="actions dialog-footer">
        <button className="primary" onClick={() => exportReport(entry)}>
          <ArrowDownToLine /> Download evidence
        </button>
        {save && (
          <button className="outline" disabled={saved} onClick={save}>
            <Bookmark />
            {saved ? 'Saved' : 'Save report'}
          </button>
        )}
      </div>
    </div>
  )
}

function App() {
  const [d, setDraft] = useState(samples[0])
  const [entry, setEntry] = useState(null)
  const [busy, setBusy] = useState(false)
  const [active, select] = useState(-1)
  const [modal, open] = useState('')
  const [view, setView] = useState('checker')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(readSaved)
  const [selected, setSelected] = useState(null)
  const [storageError, setStorageError] = useState(false)
  const timer = useRef()
  const resultRef = useRef(null)
  const r = useMemo(() => readRule(d), [d])
  const isSaved = !!entry && saved.some((e) => e.stamp === entry.stamp && e.fixed === entry.fixed)
  const close = () => {
    open('')
    setSelected(null)
  }
  const reset = (data = samples[0]) => {
    clearTimeout(timer.current)
    setBusy(false)
    setEntry(null)
    select(-1)
    setDraft(data)
    setError('')
  }
  function update(patch) {
    reset({
      ...d,
      ...('max' in patch || 'min' in patch || 'kind' in patch ? { note: '' } : {}),
      ...patch,
      id: 'custom',
      title: 'Custom rule',
      code: '',
    })
  }
  function choose(id) {
    reset(samples.find((s) => s.id === id))
  }
  function goto(v) {
    setView(v)
    window.scrollTo({ top: 0 })
  }
  function run(e) {
    e.preventDefault()
    if (busy) return
    const problem = validate(d, r)
    if (problem) {
      setError(problem)
      return
    }
    const sim = simulate(d, r)
    let index = sim.before.findIndex((v) => d.mark !== '' && +v.value === +d.mark)
    if (index === -1) index = sim.before.findIndex((v) => !v.pass)
    setError('')
    setBusy(true)
    select(-1)
    setEntry(null)
    if (window.innerWidth < 880) resultRef.current?.scrollIntoView({ block: 'start' })
    timer.current = setTimeout(
      () => {
        setBusy(false)
        setEntry({ d, r, sim, fixed: false, stamp: Date.now() })
        select(Math.max(index, 0))
        resultRef.current?.focus({ preventScroll: true })
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 25 : 950,
    )
  }
  function replay() {
    const same = simulate(d, r)
    setEntry({ ...entry, sim: same, fixed: !entry.fixed })
  }
  function write(data) {
    try {
      localStorage.setItem(reportKey, JSON.stringify(data))
      setSaved(data)
      setStorageError(false)
      return true
    } catch {
      setStorageError(true)
      return false
    }
  }
  function save() {
    if (!isSaved) write([entry, ...saved.filter((e) => e.stamp !== entry.stamp)])
  }
  const shown = selected || entry
  const titles = {
    read: 'How we read the rule',
    help: 'How it works',
    import: 'Import form limits',
    case: 'Case details',
    report: 'Simulation report',
    remove: 'Delete this report?',
  }
  return (
    <>
      <header className="top">
        <div className="wrap navbar">
          <button className="brand" aria-label="Ghost Applicant home" onClick={() => goto('checker')}>
            <img src={mark} alt="" />
            Ghost Applicant
          </button>
          <nav>
            {[
              ['checker', 'Simulator', ScanLine],
              ['reports', 'Saved reports', Bookmark],
            ].map(([key, text, Icon]) => (
              <button
                key={key}
                onClick={() => goto(key)}
                aria-current={view === key ? 'page' : undefined}
              >
                <Icon />
                {text}
              </button>
            ))}
          </nav>
          <button className="help" onClick={() => open('help')}>
            <CircleHelp /> How it works
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <div>
            <h1>
              {view === 'checker' ? (
                <>
                  Scholarship form{' '}
                  <span>
                    checker
                    <svg viewBox="0 0 180 15" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        d="M3 12Q57 -2 178 7Q112 4 35 13Q138 3 164 11"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </>
              ) : (
                'Saved reports'
              )}
            </h1>
            <p>
              {view === 'checker'
                ? 'Spot form errors that could block your scholarship application.'
                : 'Review the checks you saved in this browser.'}
            </p>
          </div>
          <img src={campus} alt="A graduate ghost checks a form above the Lagos skyline." />
        </div>
        {view === 'checker' ? (
          <div className="workspace">
            <Setup
              {...{ d, r, error, busy, update, choose, open, run, entry }}
              reset={() => reset(samples.find((s) => s.id === d.id) || samples[0])}
            />
            <Simulation
              {...{ d, r, entry, busy, active, select, open, replay, save, resultRef }}
              saved={isSaved}
            />
          </div>
        ) : (
          <section className="panel history">
            <div className="heading">
              <h2>
                <Bookmark /> {saved.length} saved {saved.length === 1 ? 'report' : 'reports'}
              </h2>
              <button
                className="outline"
                onClick={() => {
                  reset()
                  goto('checker')
                }}
              >
                <Plus />
                New check
              </button>
            </div>
            {!saved.length ? (
              <div className="emptygrid">
                <Ghost />
                <h2>No saved reports yet</h2>
                <p>Run a simulation and choose Save to keep the result here.</p>
                <button className="primary" onClick={() => goto('checker')}>
                  Open simulator <ArrowRight />
                </button>
              </div>
            ) : (
              saved.map((e) => (
                <div className="savedrow" key={e.stamp}>
                  <button
                    onClick={() => {
                      setSelected(e)
                      open('report')
                    }}
                  >
                    <FileText />
                    <div>
                      <strong>
                        {identifier(e.d)} · {e.d.mark || range(e.r)}
                      </strong>
                      <p>
                        {new Date(e.stamp).toLocaleDateString('en-GB', { dateStyle: 'medium' })} ·{' '}
                        {(() => {
                          const all = e.sim.full || e.sim.before
                          return blocked(all) + ' of ' + all.length + ' blocked'
                        })()}{' '}
                        {e.fixed ? '· Includes fix' : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    className="icon"
                    aria-label="Reopen in simulator"
                    title="Reopen in simulator"
                    onClick={() => {
                      reset(e.d)
                      setEntry(e)
                      select(
                        Math.max(
                          0,
                          e.sim.before.findIndex((x) => +x.value === +e.d.mark),
                        ),
                      )
                      goto('checker')
                    }}
                  >
                    <ScanLine />
                  </button>
                  <button className="icon" aria-label="Download report" onClick={() => exportReport(e)}>
                    <ArrowDownToLine />
                  </button>
                  <button
                    className="icon"
                    aria-label="Delete report"
                    onClick={() => {
                      setSelected(e)
                      open('remove')
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))
            )}
          </section>
        )}
        {storageError && !modal && (
          <p className="error" role="alert">
            Storage unavailable. Download the report instead.
          </p>
        )}
        <footer>
          <LockKeyhole /> Checks run on your device. No applications are submitted.
        </footer>
      </main>
      {modal && (
        <Dialog title={titles[modal]} close={close}>
          {modal === 'help' && (
            <>
              <h3>1. Choose a scholarship example</h3>
              <p>
                Try a fictional case or select Custom rule. Use one English GPA or age requirement with a
                clear minimum and upper limit.
              </p>
              <h3>2. Match the form</h3>
              <p>
                Copy the limits of a number field. Step means the smallest permitted increment. A form
                that moves in tenths can reject grades given in hundredths. Your test value is optional.
              </p>
              <h3>3. Check the ghosts</h3>
              <p>
                A local model selects the rule. We test every grade in hundredths or every whole year in
                its range. The grid shows up to 50 values, including yours. Select a ghost to inspect it,
                preview a fix, then open the report for all results.
              </p>
              <p className="fine">
                This checker cannot see server checks or custom scripts. It never contacts an application
                portal, converts a grade or decides eligibility. Saved reports stay in this browser until
                deleted.
              </p>
              <button className="primary" onClick={close}>
                Got it <Check />
              </button>
            </>
          )}
          {modal === 'read' && (
            <>
              {r.problem ? (
                <p>{r.problem}</p>
              ) : (
                <>
                  <blockquote>“{r.quote}”</blockquote>
                  <h3>
                    {fieldName(d)} {range(r)}
                  </h3>
                  <p>
                    {r.kind === 'age'
                      ? 'We test whole years.'
                      : 'We test grades in hundredths on the stated scale.'}{' '}
                    {r.exclusive && 'The lower limit is exclusive. '}
                    {r.upperExclusive && 'The upper limit is exclusive. '}
                    Check this range against the original notice.
                  </p>
                  {r.ignored?.length > 0 && (
                    <>
                      <h3>Background only</h3>
                      {r.ignored.map((text, i) => (
                        <blockquote key={i}>“{text}”</blockquote>
                      ))}
                    </>
                  )}
                  {d.id === 'adaption' && r.ignored?.length > 0 && (
                    <p>
                      Our v2 model originally misread this historical sentence at 0.653. After
                      Adaption adversarial hardening, v3 scores it at{' '}
                      <strong>{classify(r.ignored[0]).toFixed(3)}</strong> (well below the{' '}
                      {modelInfo.threshold} threshold), and the context guard also flags “Previously.”
                    </p>
                  )}
                  <p className="fine">
                    Selected rule score {r.confidence.toFixed(3)} out of 1 · threshold{' '}
                    {modelInfo.threshold} · model v{modelInfo.version} ({modelInfo.samples} examples).
                    This score measures how closely the wording resembles a requirement, never
                    eligibility.
                  </p>
                </>
              )}
              {d.id === 'adaption' ? (
                <p className="fine">
                  Gemma 4 generated both sentences through Adaption to red-team the classifier. This
                  replay runs offline on your device.
                </p>
              ) : (
                <p>
                  Separate checks verify the scale, comparisons and units. Your notice stays on this
                  device.
                </p>
              )}
              <button className="outline" onClick={close}>
                Back to setup
              </button>
            </>
          )}
          {modal === 'import' && (
            <PasteField
              d={d}
              apply={(vals) => {
                update(vals)
                close()
              }}
            />
          )}
          {modal === 'case' && entry && (
            <>
              <h3>
                {fieldName(d)} {entry.sim.before[active].value}
                {entry.fixed
                  ? entry.sim.after[active].pass
                    ? ' · Passed in preview'
                    : ' · Blocked in preview'
                  : ''}
              </h3>
              <blockquote>“{r.quote}”</blockquote>
              {entry.fixed ? (
                <>
                  <p>
                    <strong>Fix preview:</strong>{' '}
                    {describe(entry.sim.after[active], entry.sim.proposed)}
                  </p>
                  <p>
                    <strong>Original field:</strong> {describe(entry.sim.before[active], d)}
                  </p>
                </>
              ) : (
                <p>{describe(entry.sim.before[active], d)}</p>
              )}
              <p>
                The published range is {range(r)}. The original field accepts increments of {d.step} from{' '}
                {d.min} up to {d.max}.
              </p>
              {!!blocked(entry.sim.full) && (
                <p>
                  Proposed limits are {range(r)}, in steps of {entry.sim.proposed.step}. The preview only
                  changes a local copy.
                </p>
              )}
              <button className="primary" onClick={() => open('report')}>
                View report <ArrowRight />
              </button>
            </>
          )}
          {modal === 'report' && shown && (
            <Report entry={shown} save={!selected ? save : null} saved={isSaved} />
          )}
          {modal === 'remove' && (
            <>
              <p>Remove {identifier(selected.d)} from this browser? You can keep a downloaded copy.</p>
              <div className="actions">
                <button className="outline" onClick={close}>
                  Cancel
                </button>
                <button
                  className="primary danger"
                  onClick={() => {
                    if (write(saved.filter((e) => e.stamp !== selected.stamp))) close()
                  }}
                >
                  Delete report
                </button>
              </div>
            </>
          )}
          {storageError && (
            <p className="error" role="alert">
              Cannot update local storage. You can still download evidence.
            </p>
          )}
        </Dialog>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
