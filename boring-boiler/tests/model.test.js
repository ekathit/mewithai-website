import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  emptyStore,
  createStore,
  addActivity,
  attachSignal,
  isOpen
} from '../server/model.js'
import { seed } from './fixtures/mock-data.js'
const now = Date.parse('2026-09-08T08:00:00Z')
test('test-only seed has 12 isolated mock projects, linked sources and six sectors', () => {
  const d = seed(now)
  assert.equal(d.projects.length, 12)
  assert.equal(new Set(d.projects.map((p) => p.industry)).size, 6)
  assert.equal(d.projects.filter((p) => p.stage === 'CONTACT_NOW').length, 2)
  for (const s of d.signals) {
    assert.ok(d.projects.some((p) => p.id === s.project_id))
    assert.ok(s.mock)
    assert.match(s.url, /^https:\/\/example.com\//)
    assert.ok(s.source_type && s.published_date && s.detected_at && s.summary)
  }
})
test('notes do not affect contact dates or actionable alerts; visits resolve eligible alerts', () => {
  const d = seed(now)
  addActivity(d, 'project-1', { type: 'Note', note: 'Check steam demand' }, now)
  assert.equal(d.projects[0].last_contact_date, null)
  assert.equal(d.alerts[0].status, 'OPEN')
  addActivity(d, 'project-1', { type: 'Visited', note: 'Discussed scope' }, now)
  assert.equal(d.projects[0].relationship_status, 'VISITED')
  assert.equal(d.alerts[0].status, 'DISMISSED')
  addActivity(d, 'project-1', { type: 'Called', note: 'Follow-up' }, now)
  assert.equal(d.projects[0].relationship_status, 'VISITED')
})
test('historical activity cannot move last contact backward or resolve newer alerts', () => {
  const d = seed(now),
    oldContact = d.projects[1].last_contact_date
  addActivity(
    d,
    'project-2',
    { type: 'Called', note: 'Historical call', occurred_at: '2024-01-01' },
    now
  )
  assert.equal(d.projects[1].last_contact_date, oldContact)
  assert.equal(d.alerts[1].status, 'OPEN')
  assert.throws(() =>
    addActivity(
      d,
      'project-1',
      { type: 'Called', note: 'future', occurred_at: '2099-01-01' },
      now
    )
  )
  assert.throws(() =>
    addActivity(d, 'project-1', { type: 'Note', note: ' ' }, now)
  )
})
test('snooze automatically becomes actionable at its expiry, dismissal stays dismissed', () => {
  const a = {
    status: 'SNOOZED',
    snoozed_until: new Date(now + 1000).toISOString()
  }
  assert.equal(isOpen(a, now), false)
  assert.equal(isOpen(a, now + 1000), true)
  assert.equal(isOpen({ ...a, status: 'DISMISSED' }, now + 2000), false)
})
test('future ingestion attaches and deduplicates signals without duplicating projects', () => {
  const d = seed(now),
    signal = {
      external_key: 'collector:123',
      mock: true,
      source_title: 'Test',
      summary: 'Updated scope',
      source_type: 'Test',
      published_date: new Date(now).toISOString(),
      url: 'https://example.com/signal'
    }
  const s = attachSignal(d, 'project-1', signal, now)
  assert.equal(attachSignal(d, 'project-1', signal, now).id, s.id)
  assert.equal(d.projects.length, 12)
  assert.equal(d.signals.length, 37)
  assert.equal(d.alerts.length, 3)
  assert.throws(() => attachSignal(d, 'missing', signal, now))
})
test('operational store starts empty instead of seeding mock records', () => {
  const d = emptyStore(now)
  assert.equal(d.projects.length, 0)
  assert.equal(d.companies.length, 0)
  assert.equal(d.signals.length, 0)
  assert.equal(d.alerts.length, 0)
  assert.equal(d.humanActivities.length, 0)
  assert.deepEqual(d.myContacts, [])
  assert.equal(d.monitoring.cadence_days, 7)
})

test('isolated file persists changes across store instances without operational mock seed', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-store-'))
  try {
    const file = path.join(dir, 'data.json'),
      store = createStore(file),
      d = store.read()
    assert.equal(d.projects.length, 0)
    d.companies.push({
      id: 'real-company',
      name: 'Real Company',
      industry: 'Biomass',
      aliases: [],
      created_at: new Date(now).toISOString()
    })
    store.save(d)
    assert.equal(createStore(file).read().companies[0].name, 'Real Company')
    assert.equal(fs.existsSync(`${file}.tmp`), false)
  } finally {
    fs.rmSync(dir, { recursive: true })
  }
})
