// Compare v1 (192e7a2), v2 (bd94084 before Adaption hardening), and v3 (working tree).
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))

function snapshot(commit, files) {
  const temp = mkdtempSync(join(tmpdir(), 'ghost-baseline-'))
  mkdirSync(join(temp, 'src'))
  mkdirSync(join(temp, 'training'))
  writeFileSync(join(temp, 'package.json'), '{"type":"module"}')
  for (const filename of files) {
    const data = execFileSync('git', ['show', `${commit}:${filename}`], { cwd: root })
    writeFileSync(join(temp, filename), data)
  }
  for (const filename of [
    'benchmark.js',
    'scenarios.json',
    'challenge.json',
    'evaluate.js',
    'score-adaption.js',
    'adaption-sample.json',
    'adaption-heldout.json',
  ])
    copyFileSync(join(root, 'training', filename), join(temp, 'training', filename))
  return temp
}

const temps = [
  ['v1 (192e7a2)', snapshot('192e7a2', ['src/engine.js', 'src/clause-model.json'])],
  ['v2 (bd94084)', snapshot('bd94084', ['src/engine.js', 'src/bounds.js', 'src/clause-model.json'])],
]
try {
  for (const [label, cwd] of [...temps, ['v3 (Working tree)', root]]) {
    console.log(label)
    const runs = [
      ['evaluate.js'],
      ['benchmark.js'],
      ['benchmark.js', '--challenge'],
      ['score-adaption.js', 'training/adaption-sample.json'],
      ['score-adaption.js', 'training/adaption-heldout.json'],
    ]
    for (const args of runs) {
      const result = execFileSync(process.execPath, ['training/' + args[0], ...args.slice(1)], {
        cwd,
        encoding: 'utf8',
      })
      const lines = result.trim().split('\n')
      const summary = args[0] === 'score-adaption.js' ? args[1] + ': ' + lines.at(-2) : lines.at(-1)
      console.log(' ', summary)
    }
  }
} finally {
  for (const [, dir] of temps) rmSync(dir, { recursive: true, force: true })
}
