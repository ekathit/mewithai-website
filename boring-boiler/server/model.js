import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export { STAGES, RELATIONSHIPS } from '../shared/intelligence.js'
import {
  upgradeStore,
  prepareSignalIntelligence
} from './intelligence-model.js'

export const ACTIVITIES = [
  'Contacted',
  'Called',
  'Emailed',
  'Visited',
  'Meeting',
  'Note'
]
const day = 86400000
const iso = (date) => new Date(date).toISOString()
export function emptyStore(now = Date.now()) {
  return upgradeStore({
    schemaVersion: 4,
    mock: false,
    companies: [],
    projects: [],
    signals: [],
    humanActivities: [],
    alerts: [],
    myContacts: [],
    monitoring: {
      cadence_days: 7,
      last_successful_scan_at: null,
      next_scheduled_scan_at: iso(now),
      source_states: [],
      quarterly_deep_review: {
        prepared: true,
        last_completed_at: null,
        next_review_after: null,
        notes:
          'เตรียมไว้สำหรับ quarterly deep review ของ WATCHING/DORMANT projects แต่ยังไม่เปิด automation'
      }
    }
  })
}

export function isOpen(alert, now = Date.now()) {
  return (
    alert.status === 'OPEN' ||
    (alert.status === 'SNOOZED' && Date.parse(alert.snoozed_until) <= now)
  )
}
export function createStore(file) {
  function save(data) {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(data, null, 2), {
      mode: 0o600
    })
    fs.renameSync(`${file}.tmp`, file)
  }
  return {
    read() {
      if (!fs.existsSync(file)) save(emptyStore())
      const original = JSON.parse(fs.readFileSync(file, 'utf8'))
      const upgraded = upgradeStore(original)
      if (JSON.stringify(original) !== JSON.stringify(upgraded)) {
        // Backup once before the first schema upgrade; user edits and histories survive.
        const backup = `${file}.schema-v${original.schemaVersion}.bak`
        if (!fs.existsSync(backup))
          fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL)
        save(upgraded)
      }
      return upgraded
    },
    save
  }
}
export function addActivity(data, projectId, input, now = Date.now()) {
  const project = data.projects.find((p) => p.id === projectId)
  if (!project) throw new Error('ไม่พบโครงการ')
  if (
    !ACTIVITIES.includes(input.type) ||
    typeof input.note !== 'string' ||
    input.note.length > 2000 ||
    !input.note.trim()
  )
    throw new Error(
      'เลือกประเภทกิจกรรม และเขียน note ไม่เกิน 2,000 ตัวอักษร'
    )
  const occurred = input.occurred_at ? Date.parse(input.occurred_at) : now
  if (!Number.isFinite(occurred) || occurred > now)
    throw new Error('วันที่กิจกรรมต้องถูกต้อง และห้ามเป็นอนาคต')
  const activity = {
    id: crypto.randomUUID(),
    project_id: projectId,
    type: input.type,
    note: input.note.trim(),
    occurred_at: iso(occurred),
    created_at: iso(now)
  }
  data.humanActivities.unshift(activity)
  if (input.type !== 'Note') {
    if (
      !project.last_contact_date ||
      occurred >= Date.parse(project.last_contact_date)
    ) {
      project.last_contact_date = iso(occurred)
      if (input.type === 'Visited' && project.relationship_status !== 'ACTIVE')
        project.relationship_status = 'VISITED'
      else if (project.relationship_status === 'NONE')
        project.relationship_status = 'CONTACTED'
    }
    // Historical records must not resolve newer signals.
    data.alerts
      .filter(
        (a) =>
          a.project_id === projectId &&
          Date.parse(a.created_at) <= occurred &&
          a.status !== 'DISMISSED'
      )
      .forEach((a) => {
        a.status = 'DISMISSED'
        a.resolved_at = iso(now)
      })
  }
  project.updated_at = iso(now)
  return activity
}
// Future collectors supply an explicitly reviewed project id. No fuzzy auto-merging.
// Attaching evidence does not create urgency. Alert eligibility requires a future reviewed decision.
export function attachSignal(data, projectId, signal, now = Date.now()) {
  const project = data.projects.find((p) => p.id === projectId)
  if (!project) throw new Error('ไม่พบโครงการ')
  for (const field of [
    'external_key',
    'source_title',
    'summary',
    'source_type'
  ]) {
    if (typeof signal[field] !== 'string' || !signal[field].trim())
      throw new Error('Incomplete signal')
  }
  let url
  try {
    url = new URL(signal.url)
  } catch {
    throw new Error('Source URL must be HTTP(S)')
  }
  if (!['http:', 'https:'].includes(url.protocol))
    throw new Error('Source URL must be HTTP(S)')
  const intelligence = prepareSignalIntelligence(signal.intelligence)
  if (signal.published_date === null) {
    if (
      typeof intelligence.publication_date_note !== 'string' ||
      !intelligence.publication_date_note.trim()
    )
      throw new Error('Explain why the publication date is unknown.')
  } else if (
    typeof signal.published_date !== 'string' ||
    !Number.isFinite(Date.parse(signal.published_date))
  )
    throw new Error(
      'Provide a publication date or explicit unknown with a reason.'
    )
  if (typeof signal.mock !== 'boolean')
    throw new Error('Declare whether the source is mock.')
  if (signal.mock !== project.mock)
    throw new Error(
      'Mock and real evidence must not be attached to the same project.'
    )
  const existing = data.signals.find(
    (s) => s.project_id === projectId && s.external_key === signal.external_key
  )
  if (existing) return existing
  const record = {
    ...signal,
    id: crypto.randomUUID(),
    project_id: projectId,
    detected_at: iso(now),
    intelligence
  }
  data.signals.push(record)
  project.last_signal_date = iso(now)
  project.updated_at = iso(now)
  return record
}
