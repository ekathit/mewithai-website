import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createStore, attachSignal } from '../server/model.js'
import { seed } from './fixtures/mock-data.js'
import {
  upgradeStore,
  prepareSignalIntelligence,
  assessRelationshipRoute,
  createDraftIfAppropriate,
  installedBaseReviewPolicy,
  scheduleInstalledBaseReview,
  applyInstalledBaseReviewResult
} from '../server/intelligence-model.js'
import {
  createOpportunity,
  createProductFit,
  PRODUCT_FAMILIES,
  SIGNAL_LEVELS,
  STAGES
} from '../shared/intelligence.js'
const now = Date.parse('2026-09-08T08:00:00Z')
function legacy() {
  const d = seed(now)
  d.schemaVersion = 1
  for (const p of d.projects) {
    delete p.intelligence
    delete p.contacts
    delete p.last_meaningful_change_at
    delete p.mock
  }
  for (const s of d.signals) {
    delete s.intelligence
    delete s.first_detected_at
    delete s.last_updated_at
  }
  delete d.monitoring
  delete d.myContacts
  for (const c of d.companies) delete c.aliases
  return d
}
function source(overrides = {}) {
  return {
    external_key: 'fiction:esp:rev1',
    source_title: 'Fictional ESP renovation request',
    url: 'https://example.com/test/esp',
    source_type: 'TEST_DOCUMENT',
    summary: 'Existing ESP needs renovation; no boiler purchase is described.',
    published_date: '2024-03-01',
    mock: true,
    ...overrides
  }
}
function evidence(overrides = {}) {
  return {
    signal_level: 'DIRECT',
    source_reliability: 'PRIMARY',
    event_date: '2024-03-01',
    event_key: 'fiction:renovation',
    material_change: true,
    facts: [
      {
        id: 'f1',
        field: 'requirement',
        raw_value: 'Existing ESP renovation required',
        unit: null,
        basis: null,
        locator: 'Test section 1',
        qualifier: 'Fictional',
        quote: null,
        normalized: null
      }
    ],
    inferences: [
      {
        opportunity_type: 'ESP_RETROFIT',
        confidence: 'HIGH',
        rationale: 'Explicit ESP work in this fictional primary request.',
        fact_ids: ['f1'],
        unknowns: ['gas conditions', 'outage window']
      }
    ],
    ...overrides
  }
}
test('v1 migration is additive, idempotent and never fabricates intelligence', () => {
  const old = legacy(),
    original = structuredClone(old),
    d = upgradeStore(old)
  assert.deepEqual(old, original)
  assert.equal(d.schemaVersion, 5)
  assert.deepEqual(upgradeStore(d), d)
  assert.deepEqual(d.humanActivities, old.humanActivities)
  assert.deepEqual(d.alerts, old.alerts)
  for (let n = 0; n < d.projects.length; n++) {
    const { intelligence, contacts, last_meaningful_change_at, mock, ...core } = d.projects[n]
    assert.equal(mock, true)
    assert.deepEqual(core, old.projects[n])
    assert.deepEqual(intelligence.opportunities, [])
    assert.equal(intelligence.industry_priority, 'UNASSESSED')
    assert.equal(intelligence.timing.contact_appropriate, null)
    assert.equal(intelligence.identity.decision, 'UNREVIEWED')
  }
  assert.equal(d.signals[0].intelligence.signal_level, null)
  assert.deepEqual(d.signals[0].intelligence.facts, [])
})
test('local migration backs up original bytes once and retains human edits', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-v2-'))
  try {
    const file = path.join(dir, 'data.json'),
      old = legacy()
    old.projects[0].relationship_status = 'VISITED'
    const bytes = JSON.stringify(old, null, 3)
    fs.writeFileSync(file, bytes)
    const store = createStore(file),
      migrated = store.read()
    assert.equal(fs.readFileSync(`${file}.schema-v1.bak`, 'utf8'), bytes)
    assert.equal(migrated.projects[0].relationship_status, 'VISITED')
    migrated.projects[0].intelligence.timing.contact_reason =
      'Human-reviewed reason'
    store.save(migrated)
    assert.equal(
      store.read().projects[0].intelligence.timing.contact_reason,
      'Human-reviewed reason'
    )
    assert.equal(fs.readFileSync(`${file}.schema-v1.bak`, 'utf8'), bytes)
    assert.equal(fs.existsSync(`${file}.schema-v2.bak`), false)
  } finally {
    fs.rmSync(dir, { recursive: true })
  }
})
test('unknown future schemas fail closed without modifying the file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-future-'))
  try {
    const file = path.join(dir, 'data.json'),
      bytes = '{"schemaVersion":99}'
    fs.writeFileSync(file, bytes)
    assert.throws(() => createStore(file).read(), /Unsupported/)
    assert.equal(fs.readFileSync(file, 'utf8'), bytes)
  } finally {
    fs.rmSync(dir, { recursive: true })
  }
})
test('standalone partner ESP is represented without any boiler specification', () => {
  const d = seed(now),
    boiler = createOpportunity('boiler-package', 'NEW_BOILER'),
    esp = createOpportunity('esp-package', 'ESP_RETROFIT')
  assert.equal(esp.privilege_fit, 'UNKNOWN')
  assert.equal(esp.confidence, null)
  assert.deepEqual(esp.technical_requirements, [])
  Object.assign(boiler, { privilege_fit: 'LOW' })
  Object.assign(esp, {
    scope: 'STANDALONE',
    supply_route: 'PARTNER_SUPPLY',
    privilege_fit: 'HIGH',
    confidence: 'HIGH'
  })
  d.projects[0].intelligence.opportunities.push(boiler, esp)
  const upgraded = upgradeStore(d)
  assert.equal(
    upgraded.projects[0].intelligence.opportunities[1].privilege_fit,
    'HIGH'
  )
  assert.equal(
    upgraded.projects[0].intelligence.opportunities[0].privilege_fit,
    'LOW'
  )
  assert.throws(() => createOpportunity('x', 'MADE_UP_TYPE'))
})
test('individual project/signal defaults do not share mutable arrays', () => {
  const d = seed(now)
  d.projects[0].intelligence.identity.plant_aliases.push('Demo alias')
  d.signals[0].intelligence.facts.push({ id: 'test' })
  assert.deepEqual(d.projects[1].intelligence.identity.plant_aliases, [])
  assert.deepEqual(d.signals[1].intelligence.facts, [])
})
test('historical DIRECT evidence retains source dates and never creates new urgency', () => {
  const d = seed(now),
    beforeAlerts = structuredClone(d.alerts),
    stage = d.projects[0].stage
  const s = attachSignal(
    d,
    'project-1',
    source({ intelligence: evidence() }),
    now
  )
  assert.equal(s.published_date, '2024-03-01')
  assert.equal(s.intelligence.event_date, '2024-03-01')
  assert.equal(s.detected_at, new Date(now).toISOString())
  assert.equal(s.intelligence.inferences[0].confidence, 'HIGH')
  assert.deepEqual(d.alerts, beforeAlerts)
  assert.equal(d.projects[0].stage, stage)
  const count = d.signals.length
  assert.equal(
    attachSignal(d, 'project-1', source({ intelligence: evidence() }), now).id,
    s.id
  )
  assert.equal(d.signals.length, count)
})
test('NOISE and unclassified intake cannot alert or change project fit', () => {
  const d = seed(now),
    before = structuredClone(d.alerts),
    fit = d.projects[0].privilege_fit
  attachSignal(
    d,
    'project-1',
    source({ intelligence: { signal_level: 'NOISE', material_change: false } }),
    now
  )
  attachSignal(
    d,
    'project-1',
    source({ external_key: 'fiction:unclassified' }),
    now
  )
  assert.deepEqual(d.alerts, before)
  assert.equal(d.projects[0].privilege_fit, fit)
})
test('signal strength cannot be confused with lifecycle, and unsupported inference facts are rejected', () => {
  assert.equal(
    SIGNAL_LEVELS.some((s) => STAGES.includes(s)),
    false
  )
  assert.throws(
    () => prepareSignalIntelligence(evidence({ signal_level: 'CONTACT_NOW' })),
    /separate/
  )
  const e = evidence()
  e.inferences[0].fact_ids = ['does-not-exist']
  assert.throws(() => prepareSignalIntelligence(e), /linked facts/)
  assert.throws(
    () =>
      prepareSignalIntelligence(
        evidence({ facts: [{ id: 'x', field: 'size', raw_value: '80 TPH' }] })
      ),
    /locator/
  )
})
test('contradictory technical facts retain original values, units and qualifiers', () => {
  const e = evidence({
    facts: [
      {
        id: 'a',
        field: 'pressure',
        raw_value: '32–125',
        unit: 'BARG',
        basis: 'gauge',
        locator: 'Fictional slide A',
        qualifier: 'product claim'
      },
      {
        id: 'b',
        field: 'pressure',
        raw_value: '32–125',
        unit: 'kg/cm²',
        basis: null,
        locator: 'Fictional table B',
        qualifier: 'basis unspecified'
      }
    ],
    inferences: []
  })
  assert.deepEqual(prepareSignalIntelligence(e).facts, e.facts)
})
test('unknown publication dates need a reason; no invented publication date or mock flag', () => {
  const d = seed(now)
  assert.throws(
    () => attachSignal(d, 'project-1', source({ published_date: null }), now),
    /unknown/
  )
  const s = attachSignal(
    d,
    'project-1',
    source({
      published_date: null,
      intelligence: {
        publication_date_note:
          'No publication date stated in this test document.'
      }
    }),
    now
  )
  assert.equal(s.published_date, null)
  assert.equal(s.intelligence.signal_level, null)
  assert.throws(
    () => attachSignal(d, 'project-1', source({ mock: undefined }), now),
    /mock/
  )
  assert.throws(
    () =>
      attachSignal(d, 'project-1', source({ url: 'javascript:alert(1)' }), now),
    /HTTP/
  )
})

test('real evidence cannot contaminate the demo project history', () => {
  const d = seed(now)
  const count = d.signals.length
  assert.throws(
    () => attachSignal(d, 'project-1', source({ mock: false }), now),
    /Mock and real/
  )
  assert.equal(d.signals.length, count)
})

test('v5 operating model adds weekly cadence, contacts and installed-base follow-up policy', () => {
  const old = legacy(),
    d = upgradeStore(old)
  assert.equal(d.schemaVersion, 5)
  assert.equal(d.monitoring.cadence_days, 7)
  assert.equal(d.monitoring.last_successful_scan_at, null)
  assert.ok(Array.isArray(d.monitoring.source_states))
  assert.equal(d.monitoring.quarterly_deep_review.prepared, true)
  assert.deepEqual(d.myContacts, [])
  assert.equal(d.projects[0].last_meaningful_change_at, d.projects[0].last_signal_date)
  assert.deepEqual(
    d.projects[0].intelligence.installed_base.product_fits.map(
      (fit) => fit.product_family
    ),
    PRODUCT_FAMILIES
  )
  assert.ok(
    d.projects[0].intelligence.installed_base.product_fits.every(
      (fit) => fit.fit === 'UNKNOWN'
    )
  )
  assert.equal(
    d.projects[0].intelligence.installed_base.aftermarket_potential,
    'UNKNOWN'
  )
  assert.equal(d.projects[0].intelligence.installed_base.review_interval_days, 180)
  assert.ok(d.projects[0].intelligence.installed_base.next_installed_base_review_at)
  assert.equal(d.signals[0].first_detected_at, d.signals[0].detected_at)
  assert.equal(d.signals[0].last_updated_at, d.signals[0].detected_at)
  assert.equal(d.projects[0].contacts.responsible_person, null)
  assert.deepEqual(d.projects[0].contacts.my_contact_ids, [])
  assert.equal(
    d.projects[0].contacts.relationship_route,
    'RESEARCH_CONTACT_PATH'
  )
})

test('relationship route separates project responsible person from My Contact', () => {
  const d = seed(now)
  d.myContacts.push(
    {
      id: 'contact-a',
      company_id: 'company-2',
      name: 'Anan Example',
      position: 'Maintenance Manager',
      email: null,
      phone: null,
      relationship_level: 'ACTIVE',
      preferred_language: 'TH',
      communication_style: 'brief',
      last_contact_date: '2026-01-01',
      notes: 'Test private relationship.',
      status: 'ACTIVE',
      last_verified_date: '2026-01-01'
    },
    {
      id: 'contact-b',
      company_id: 'company-2',
      name: 'May Example',
      position: 'Plant Manager',
      email: null,
      phone: null,
      relationship_level: 'MET',
      preferred_language: 'TH',
      communication_style: 'formal',
      last_contact_date: null,
      notes: '',
      status: 'UNKNOWN',
      last_verified_date: null
    }
  )
  d.projects[1].contacts.my_contact_ids = ['contact-a', 'contact-b']
  d.projects[1].contacts.responsible_person = {
    name: 'Somchai Example',
    role: 'Project Manager',
    company: 'GETABEC',
    email: null,
    phone: null,
    source_title: 'Test source',
    source_url: 'https://example.com/project-contact',
    source_date: '2026-01-02',
    last_verified_date: '2026-01-02',
    confidence: 'HIGH',
    notes: 'Fictional test contact.'
  }
  assert.equal(
    assessRelationshipRoute(d, d.projects[1]).relationship_route,
    'CONTACT_MY_CONTACT_FIRST'
  )
  d.projects[2].company_id = 'company-2'
  d.projects[2].contacts.my_contact_ids = ['contact-a']
  assert.equal(
    assessRelationshipRoute(d, d.projects[2]).relationship_route,
    'CONTACT_MY_CONTACT'
  )
  d.projects[3].company_id = 'company-2'
  d.projects[3].contacts.my_contact_ids = ['contact-a']
  d.projects[3].contacts.responsible_person = {
    ...d.projects[1].contacts.responsible_person,
    my_contact_id: 'contact-a'
  }
  assert.equal(
    assessRelationshipRoute(d, d.projects[3]).relationship_route,
    'DIRECT_CONTACT'
  )
})

test('outreach draft is unsent and does not fabricate boiler procurement', () => {
  const d = seed(now),
    project = d.projects[0],
    route = assessRelationshipRoute(d, project),
    draft = createDraftIfAppropriate(d, project, route)
  assert.equal(draft.sent, false)
  assert.match(draft.body, /อาจเกี่ยวข้องกับ Steam \/ Boiler \/ ESP/)
  assert.doesNotMatch(draft.body, /กำลังซื้อ Boiler ใหม่/)
  const quiet = d.projects.find((p) => p.stage === 'WATCHING')
  assert.equal(createDraftIfAppropriate(d, quiet, route), null)
})


test('installed-base product fits are independent and evidence-gated', () => {
  const d = seed(now),
    project = d.projects[0]
  const fits = project.intelligence.installed_base.product_fits
  fits.find((fit) => fit.product_family === 'JOYROLL').fit = 'HIGH'
  fits.find((fit) => fit.product_family === 'JOYROLL').confidence = 'HIGH'
  fits.find((fit) => fit.product_family === 'JOYROLL').relevant_equipment =
    'Fuel Belt Conveyor'
  fits.find((fit) => fit.product_family === 'JOYROLL').commercial_trigger =
    'UNKNOWN'
  fits.find((fit) => fit.product_family === 'JOYROLL').recommended_timing =
    'WATCH'
  assert.equal(
    fits.find((fit) => fit.product_family === 'DOUBLE_ARROW_BELT').fit,
    'UNKNOWN'
  )
  assert.equal(
    fits.find((fit) => fit.product_family === 'MACKCHAIN').fit,
    'UNKNOWN'
  )
  assert.throws(() => createProductFit('GENERIC_CONVEYOR'))
})

test('completed project lifecycle can coexist with aftermarket watching', () => {
  const d = seed(now),
    project = d.projects[0]
  project.stage = 'WON'
  project.intelligence.lifecycle.project_status = 'PROJECT_COMPLETED'
  project.intelligence.lifecycle.aftermarket_status = 'WATCHING'
  project.intelligence.lifecycle.commercial_operation_date = '2025-01-01'
  const upgraded = upgradeStore(d)
  assert.equal(upgraded.projects[0].stage, 'WON')
  assert.equal(
    upgraded.projects[0].intelligence.lifecycle.project_status,
    'PROJECT_COMPLETED'
  )
  assert.equal(
    upgraded.projects[0].intelligence.lifecycle.aftermarket_status,
    'WATCHING'
  )
})

test('product-family inference supports belt, chain, QADRI and Privilege aftermarket without generic conveyor collapse', () => {
  const e = evidence({
    facts: [
      {
        id: 'belt',
        field: 'installed_equipment',
        raw_value: 'Fuel Belt Conveyor',
        unit: null,
        basis: null,
        locator: 'Test plant note',
        qualifier: null
      },
      {
        id: 'boiler',
        field: 'maintenance_scope',
        raw_value: 'Operating boiler modernization',
        unit: null,
        basis: null,
        locator: 'Test maintenance plan',
        qualifier: null
      }
    ],
    inferences: [
      {
        opportunity_type: 'CONVEYOR_BELT_AFTERMARKET',
        product_family: 'DRB_BELT',
        confidence: 'MEDIUM',
        rationale: 'A belt conveyor is identified, but belt specifications are unknown.',
        fact_ids: ['belt'],
        unknowns: ['belt width', 'cover grade']
      },
      {
        opportunity_type: 'ROLLER_IDLER_PULLEY_AFTERMARKET',
        product_family: 'JOYROLL',
        confidence: 'MEDIUM',
        rationale: 'A belt conveyor may have roller/idler/pulley needs, but no component spec is known.',
        fact_ids: ['belt'],
        unknowns: ['idler type', 'pulley dimensions']
      },
      {
        opportunity_type: 'PRIVILEGE_BOILER_AFTERMARKET',
        product_family: 'PRIVILEGE_AFTERMARKET',
        confidence: 'HIGH',
        rationale: 'Operating boiler modernization is explicit.',
        fact_ids: ['boiler'],
        unknowns: ['pressure parts', 'shutdown date']
      }
    ]
  })
  const prepared = prepareSignalIntelligence(e)
  assert.deepEqual(
    prepared.inferences.map((inference) => inference.product_family),
    ['DRB_BELT', 'JOYROLL', 'PRIVILEGE_AFTERMARKET']
  )
  assert.throws(
    () =>
      prepareSignalIntelligence(
        evidence({
          inferences: [
            {
              opportunity_type: 'CONVEYOR_BELT_AFTERMARKET',
              product_family: 'GENERIC_CONVEYOR',
              confidence: 'LOW',
              rationale: 'Unsupported generic conveyor category.',
              fact_ids: ['f1'],
              unknowns: []
            }
          ]
        })
      ),
    /product family/
  )
})


test('aftermarket review cadence follows fit without changing weekly active cadence', () => {
  const d = seed(now),
    project = d.projects[0],
    fits = project.intelligence.installed_base.product_fits
  assert.equal(d.monitoring.cadence_days, 7)
  assert.deepEqual(installedBaseReviewPolicy(project.intelligence.installed_base), {
    aftermarket_potential: 'UNKNOWN',
    review_interval_days: 180
  })
  fits.find((fit) => fit.product_family === 'JOYROLL').fit = 'MEDIUM'
  assert.deepEqual(installedBaseReviewPolicy(project.intelligence.installed_base), {
    aftermarket_potential: 'MEDIUM',
    review_interval_days: 90
  })
  fits.find((fit) => fit.product_family === 'DRB_BELT').fit = 'HIGH'
  assert.deepEqual(installedBaseReviewPolicy(project.intelligence.installed_base), {
    aftermarket_potential: 'HIGH',
    review_interval_days: 60
  })
  project.intelligence.installed_base.last_installed_base_review_at =
    '2026-01-01T00:00:00.000Z'
  scheduleInstalledBaseReview(project, '2026-01-01T00:00:00.000Z')
  assert.equal(project.intelligence.installed_base.review_interval_days, 60)
  assert.match(project.intelligence.installed_base.next_installed_base_review_at, /^2026-03-02/)
  assert.equal(d.monitoring.cadence_days, 7)
})

test('periodic installed-base review does not create fake urgency for no-change outcomes', () => {
  const d = seed(now),
    beforeAlerts = structuredClone(d.alerts)
  applyInstalledBaseReviewResult(
    d,
    'project-1',
    { outcome: 'NO_CHANGE' },
    '2026-02-01T00:00:00.000Z'
  )
  assert.deepEqual(d.alerts, beforeAlerts)
  assert.equal(
    d.projects[0].intelligence.installed_base.active_aftermarket_opportunity,
    false
  )
  assert.equal(
    d.projects[0].intelligence.installed_base.last_review_outcome,
    'NO_CHANGE'
  )
})

test('new installed-equipment evidence updates base state without contact-now urgency', () => {
  const d = seed(now),
    beforeAlerts = structuredClone(d.alerts)
  applyInstalledBaseReviewResult(
    d,
    'project-1',
    { outcome: 'NEW_EQUIPMENT_EVIDENCE' },
    '2026-02-01T00:00:00.000Z'
  )
  assert.deepEqual(d.alerts, beforeAlerts)
  assert.equal(
    d.projects[0].intelligence.lifecycle.aftermarket_status,
    'EQUIPMENT_IDENTIFIED'
  )
  assert.equal(d.projects[0].stage, 'CONTACT_NOW')
})

test('commercial trigger can reactivate aftermarket monitoring before periodic review', () => {
  const d = seed(now),
    beforeAlerts = structuredClone(d.alerts)
  applyInstalledBaseReviewResult(
    d,
    'project-1',
    { outcome: 'REACTIVATE', commercial_trigger: 'SHUTDOWN' },
    '2026-02-01T00:00:00.000Z'
  )
  assert.deepEqual(d.alerts, beforeAlerts)
  assert.equal(
    d.projects[0].intelligence.installed_base.active_aftermarket_opportunity,
    true
  )
  assert.equal(
    d.projects[0].intelligence.installed_base.last_commercial_trigger,
    'SHUTDOWN'
  )
  assert.equal(
    d.projects[0].intelligence.lifecycle.aftermarket_status,
    'REPLACEMENT_OR_SPARES_OPPORTUNITY'
  )
})

test('awarded package stops only that CAPEX follow-up while other packages remain open', () => {
  const d = seed(now)
  d.projects[0].intelligence.opportunities = [
    {
      ...createOpportunity('boiler-awarded', 'NEW_BOILER'),
      product_family: 'BOILER_NEW',
      package_status: 'AWARDED',
      active_capex_follow_up: false,
      awarded_supplier: 'Known Boiler Supplier',
      award_date: '2026-01-01',
      commissioning_schedule: '2027'
    },
    {
      ...createOpportunity('conveyor-open', 'CONVEYOR_BELT_AFTERMARKET'),
      product_family: 'DRB_BELT',
      lifecycle: 'INSTALLED_BASE_AFTERMARKET',
      package_status: 'PROCUREMENT_OPEN',
      active_capex_follow_up: true
    },
    {
      ...createOpportunity('esp-unknown', 'ESP_RETROFIT'),
      product_family: 'ESP',
      package_status: 'UNKNOWN',
      active_capex_follow_up: true
    }
  ]
  const upgraded = upgradeStore(d)
  assert.equal(
    upgraded.projects[0].intelligence.opportunities[0].active_capex_follow_up,
    false
  )
  assert.equal(
    upgraded.projects[0].intelligence.opportunities[1].active_capex_follow_up,
    true
  )
  assert.equal(
    upgraded.projects[0].intelligence.opportunities[2].active_capex_follow_up,
    true
  )
  const bad = structuredClone(d)
  bad.projects[0].intelligence.opportunities[0].active_capex_follow_up = true
  assert.throws(() => upgradeStore(bad), /stop active follow-up/)
})
