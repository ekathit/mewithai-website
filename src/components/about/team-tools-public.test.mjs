import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { teamToolsPublic, toolStatusLabels } from './team-tools-public.mjs'
import { publicProfiles } from './about-content.mjs'

const ids = ['rapee', 'kai', 'rei', 'yuna', 'sirichok', 'tao', 'fon', 'wilai', 'sasin', 'roza']
const statuses = ['installed', 'assigned', 'runtimeVerified', 'unavailable']
const evidence = JSON.parse(await readFile(new URL('./fixtures/team-tools-audit.json', import.meta.url), 'utf8'))
const sortedKeys = value => Object.keys(value).sort()
const exactKeys = (value, keys) => assert.deepEqual(sortedKeys(value), [...keys].sort())

function bilingual(value) {
  exactKeys(value, ['th', 'en'])
  for (const language of ['th', 'en']) {
    assert.equal(typeof value[language], 'string')
    assert.ok(value[language].trim().length > 0)
  }
}

test('public manifest covers exactly the ten publishable employees', () => {
  assert.deepEqual(sortedKeys(teamToolsPublic), [...ids].sort())
  assert.deepEqual(publicProfiles().map(profile => profile.id).sort(), [...ids].sort())
  for (const [id, person] of Object.entries(teamToolsPublic)) {
    exactKeys(person, ['employeeId', 'tools'])
    assert.equal(person.employeeId, id)
    assert.ok(Array.isArray(person.tools))
    assert.equal(new Set(person.tools.map(tool => tool.name)).size, person.tools.length)
  }
})

test('tool exports use only approved fields, statuses and bilingual public copy', () => {
  exactKeys(toolStatusLabels, statuses)
  for (const label of Object.values(toolStatusLabels)) bilingual(label)
  for (const person of Object.values(teamToolsPublic)) {
    for (const tool of person.tools) {
      exactKeys(tool, ['name', 'category', 'publicDescription', 'publicStatus'])
      assert.ok(typeof tool.name === 'string' && tool.name.trim())
      assert.ok(['Skill', 'Tool', 'Plugin'].includes(tool.category))
      assert.ok(statuses.includes(tool.publicStatus))
      bilingual(tool.publicDescription)
    }
  }
})

test('public data cannot carry private paths, endpoints, secrets or audit references', () => {
  const payload = JSON.stringify({ teamToolsPublic, toolStatusLabels })
  for (const forbidden of [
    /(?:https?|file|plugin):/i,
    /(?:\/Users\/|\/Applications\/|\/Library\/|[A-Z]:\\|~\/|\.\.\/)/i,
    /(?:localhost|127\.0\.0\.1|\.env\b|api[_-]?key|authorization|bearer\s|keychain|credential)/i,
    /(?:sk[-_][a-z0-9]{12,}|github_pat_|gh[pousr]_[a-z0-9]{12,})/i,
    /[a-f0-9]{40,}/i,
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
    /(?:assignmentSources|installationSources|runtimeEvidence|localPath|clientInfo)/,
  ]) assert.doesNotMatch(payload, forbidden)
})

test('every published assignment and status traces to a sanitized audit record', () => {
  const sources = new Map(evidence.sources.map(source => [source.id, source]))
  const publishedCount = Object.values(teamToolsPublic).reduce((count, p) => count + p.tools.length, 0)
  assert.equal(evidence.toolEvidence.length, publishedCount)
  for (const person of Object.values(teamToolsPublic)) {
    for (const tool of person.tools) {
      const matches = evidence.toolEvidence.filter(record => record.employeeId === person.employeeId && record.toolName === tool.name)
      assert.equal(matches.length, 1, `${person.employeeId}: ${tool.name} needs one evidence record`)
      const record = matches[0]
      assert.equal(record.publicStatus, tool.publicStatus)
      assert.ok(record.assignmentSources.length > 0)
      for (const ref of [...record.assignmentSources, ...record.installationSources, ...record.runtimeEvidence]) {
        assert.ok(sources.has(ref), `unknown source ${ref}`)
        assert.match(sources.get(ref).sha256, /^[a-f0-9]{64}$/)
      }
      if (tool.publicStatus === 'installed') assert.ok(record.installationSources.length)
      if (tool.publicStatus === 'runtimeVerified') assert.ok(record.runtimeEvidence.length)
      if (tool.publicStatus === 'assigned') assert.equal(record.runtimeEvidence.length, 0)
    }
  }
})

test('installed packages confer only employee-specific assignments, never runtime verification', () => {
  const packageNames = new Map([
    ['Find Skills', ['find-skills']], ['DOCX & XLSX Skills', ['anthropic-docx', 'anthropic-xlsx']],
    ['Matt Pocock Skills', ['matt-pocock']], ['UX UI Pro Max', ['ui-ux-pro-max']], ['Taste', ['taste']],
  ])
  for (const person of Object.values(teamToolsPublic)) {
    for (const tool of person.tools) {
      for (const packageId of packageNames.get(tool.name) ?? []) {
        const pkg = evidence.packageVerification.find(item => item.id === packageId)
        assert.ok(pkg && pkg.employees.includes(person.employeeId))
        assert.equal(pkg.blocked, false)
        assert.equal(pkg.allPinnedFilesMatch, true)
        assert.ok(pkg.pinnedFileCount > 0)
        assert.equal(tool.publicStatus, 'assigned')
      }
    }
  }
  assert.equal(evidence.packageVerification.find(pkg => pkg.id === 'karpathy').blocked, true)
  assert.ok(Object.values(teamToolsPublic).every(person => person.tools.every(tool => tool.name !== 'Karpathy')))
})

test('native runtime claims retain the verified employee, date and narrow operation', () => {
  const actorsByTool = {
    'Shot Director': ['yuna', 'fon'], 'Screenwriting Dialogue': ['roza'],
    Exa: ['tao', 'sirichok'], 'FFmpeg & FFprobe': ['fon'],
  }
  for (const person of Object.values(teamToolsPublic)) {
    for (const tool of person.tools.filter(item => item.publicStatus === 'runtimeVerified')) {
      assert.ok(actorsByTool[tool.name]?.includes(person.employeeId))
      const record = evidence.toolEvidence.find(item => item.employeeId === person.employeeId && item.toolName === tool.name)
      assert.ok(record.runtimeEvidence.length > 0)
      for (const ref of record.runtimeEvidence) assert.equal(evidence.sources.find(source => source.id === ref).evidenceDate, '2026-11-26')
      assert.equal(toolStatusLabels.runtimeVerified.en, 'Activated')
      assert.doesNotMatch(tool.publicDescription.en, /Verified|current access not rechecked/)
      if (['Shot Director', 'Screenwriting Dialogue'].includes(tool.name)) assert.match(tool.publicDescription.en, /planning|guidance/i)
      if (tool.name === 'FFmpeg & FFprobe') assert.match(record.scope, /schematic animatic previews/)
    }
  }
  assert.equal(evidence.runtimeSummary.freshCallsPerformed, 0)
  for (const value of Object.values(evidence.installedMediaVerification)) assert.equal(value.pinnedHashMatches, true)
  for (const value of Object.values(evidence.creativeResourceVerification)) assert.equal(value.matchesSourceDefinition, true)
})

test('requested Founder Skill and OpenArt profile entries retain assigned status without runtime claims', () => {
  assert.ok(!teamToolsPublic.rapee.tools.some(t => t.name === 'DOCX & XLSX Skills'))
  for (const [id, name, category] of [['rapee','Founder Skill','Skill'],['fon','OpenArt','Plugin']]) {
    const tool = teamToolsPublic[id].tools.find(t => t.name === name)
    assert.equal(tool.category, category)
    assert.equal(tool.publicStatus, 'assigned')
  }
})

test('Kai leads with the user-selected Ponytail example without claiming native runtime verification', () => {
  const first = teamToolsPublic.kai.tools[0]
  assert.equal(first.name, 'Ponytail')
  assert.equal(first.publicStatus, 'assigned')
  const record = evidence.toolEvidence.find(item => item.employeeId === 'kai' && item.toolName === 'Ponytail')
  assert.deepEqual(record.runtimeEvidence, [])
  assert.deepEqual(record.installationSources, [])
})
