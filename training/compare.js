// Compare with the code as it stood when the first scenarios were frozen.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const temp = mkdtempSync(join(tmpdir(), 'ghost-baseline-'))
try {
  mkdirSync(join(temp, 'src'))
  mkdirSync(join(temp, 'training'))
  writeFileSync(join(temp, 'package.json'), '{"type":"module"}')
  for (const filename of ['engine.js', 'clause-model.json']) {
    const data = execFileSync('git', ['show', '192e7a2:src/' + filename], { cwd: root })
    writeFileSync(join(temp, 'src', filename), data)
  }
  for (const filename of ['benchmark.js', 'scenarios.json', 'challenge.json', 'evaluate.js'])
    copyFileSync(join(root, 'training', filename), join(temp, 'training', filename))
  for (const [label, cwd] of [
    ['192e7a2', temp],
    ['Working tree', root],
  ]) {
    console.log(label)
    for (const args of [['evaluate.js'], ['benchmark.js'], ['benchmark.js', '--challenge']]) {
      const result = execFileSync(process.execPath, ['training/' + args[0], ...args.slice(1)], {
        cwd,
        encoding: 'utf8',
      })
      console.log(result.trim().split('\n').at(-1))
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
