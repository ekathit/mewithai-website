import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { createStore } from './model.js'
import { upgradeStore } from './intelligence-model.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataFile =
  process.env.BORING_BOILER_DATA_FILE || path.join(root, '.local', 'data.json')

function isMockProject(project) {
  return project.mock === true || project.dataOrigin === 'MOCK'
}

function isAmbiguousProject(project) {
  return (
    project.mock !== true &&
    project.mock !== false &&
    !['MOCK', 'HISTORICAL_RESEARCH', 'LIVE'].includes(project.dataOrigin)
  )
}

function isMockSignal(signal, mockProjectIds) {
  return signal.mock === true || mockProjectIds.has(signal.project_id)
}

function isAmbiguousSignal(signal) {
  return signal.mock !== true && signal.mock !== false
}

function isMockContact(contact) {
  return contact.mock === true || contact.dataOrigin === 'MOCK'
}

function isAmbiguousContact(contact) {
  return (
    contact.mock !== true &&
    contact.dataOrigin !== 'MOCK' &&
    contact.mock !== false &&
    !['HISTORICAL_RESEARCH', 'LIVE'].includes(contact.dataOrigin)
  )
}

if (!fs.existsSync(dataFile)) {
  console.log(
    JSON.stringify(
      {
        dataFile,
        removed: {
          projects: 0,
          companies: 0,
          signals: 0,
          alerts: 0,
          activities: 0,
          contacts: 0
        },
        ambiguous: { projects: [], signals: [], contacts: [] },
        note: 'No operational data file existed.'
      },
      null,
      2
    )
  )
  process.exit(0)
}

const store = createStore(dataFile)
const before = store.read()
const mockProjectIds = new Set(before.projects.filter(isMockProject).map((p) => p.id))
const mockCompanyIds = new Set(
  before.projects.filter((p) => mockProjectIds.has(p.id)).map((p) => p.company_id)
)
const mockSignalIds = new Set(
  before.signals.filter((s) => isMockSignal(s, mockProjectIds)).map((s) => s.id)
)
const mockAlertIds = new Set(
  before.alerts
    .filter((a) => mockProjectIds.has(a.project_id) || mockSignalIds.has(a.signal_id))
    .map((a) => a.id)
)
const mockActivityIds = new Set(
  before.humanActivities.filter((a) => mockProjectIds.has(a.project_id)).map((a) => a.id)
)
const mockContactIds = new Set((before.myContacts || []).filter(isMockContact).map((c) => c.id))

const ambiguous = {
  projects: before.projects.filter(isAmbiguousProject).map((p) => p.id),
  signals: before.signals.filter(isAmbiguousSignal).map((s) => s.id),
  contacts: (before.myContacts || []).filter(isAmbiguousContact).map((c) => c.id)
}

const after = {
  ...before,
  mock: false,
  projects: before.projects.filter((p) => !mockProjectIds.has(p.id)),
  signals: before.signals.filter((s) => !mockSignalIds.has(s.id)),
  alerts: before.alerts.filter((a) => !mockAlertIds.has(a.id)),
  humanActivities: before.humanActivities.filter((a) => !mockActivityIds.has(a.id)),
  myContacts: (before.myContacts || []).filter((c) => !mockContactIds.has(c.id))
}

const remainingCompanyIds = new Set(after.projects.map((p) => p.company_id))
for (const contact of after.myContacts) remainingCompanyIds.add(contact.company_id)
after.companies = before.companies.filter(
  (company) => !mockCompanyIds.has(company.id) || remainingCompanyIds.has(company.id)
)

const actuallyRemovedCompanies = before.companies.length - after.companies.length
const backup = `${dataFile}.pre-mock-removal-${new Date().toISOString().replace(/[:.]/g, '-')}.bak`
fs.copyFileSync(dataFile, backup, fs.constants.COPYFILE_EXCL)
store.save(upgradeStore(after))

console.log(
  JSON.stringify(
    {
      dataFile,
      backup,
      removed: {
        projects: mockProjectIds.size,
        companies: actuallyRemovedCompanies,
        signals: mockSignalIds.size,
        alerts: mockAlertIds.size,
        activities: mockActivityIds.size,
        contacts: mockContactIds.size
      },
      ambiguous,
      remaining: {
        projects: after.projects.length,
        companies: after.companies.length,
        signals: after.signals.length,
        alerts: after.alerts.length,
        activities: after.humanActivities.length,
        contacts: after.myContacts.length
      }
    },
    null,
    2
  )
)
