import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { createStore } from '../server/model.js'

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')

test('historical pilot import adds review-gated real records without creating urgency', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-historical-'))
  try {
    const file = path.join(dir, 'data.json'),
      store = createStore(file)
    const before = store.read()
    assert.equal(before.projects.length, 0)
    execFileSync(process.execPath, ['server/import-historical-pilot.js'], {
      cwd: repoRoot,
      env: { ...process.env, BORING_BOILER_DATA_FILE: file },
      encoding: 'utf8'
    })
    execFileSync(process.execPath, ['server/import-historical-pilot.js'], {
      cwd: repoRoot,
      env: { ...process.env, BORING_BOILER_DATA_FILE: file },
      encoding: 'utf8'
    })
    const after = createStore(file).read(),
      real = after.projects.filter((p) => p.dataOrigin === 'HISTORICAL_RESEARCH')
    assert.equal(real.length, 27)
    assert.equal(after.signals.filter((s) => s.mock === false).length, 27)
    assert.equal(after.projects.length, 27)
    assert.deepEqual(after.alerts, before.alerts)
    assert.ok(real.every((p) => p.mock === false))
    assert.ok(real.every((p) => p.researchReviewStatus === 'NEEDS_REVIEW'))
    assert.ok(
      real.every((p) =>
        p.intelligence.opportunities.some((o) =>
          o.technical_requirements.some((r) => r.raw_value === null)
        )
      )
    )
    assert.equal(
      real.filter((p) => p.intelligence.identity.decision === 'AMBIGUOUS')
        .length,
      12
    )
    assert.ok(fs.existsSync(`${file}.pre-historical-pilot.bak`))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
