import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadLocalEnv } from './env.js'
import { createStore } from './model.js'
import { createSupabaseJsonStore } from './supabase-store.js'
import { countStore } from './store-report.js'

const root = fileURLToPath(new URL('..', import.meta.url))
loadLocalEnv(path.join(root, '.env.local'))
loadLocalEnv(path.join(root, '.env.production.local'))
const sourceFile = process.env.BORING_BOILER_DATA_FILE || path.join(root, '.local/data.json')
const sourceStore = createStore(sourceFile)
const data = sourceStore.read()
const countsBefore = countStore(data)
if (countsBefore.mockCompanies || countsBefore.mockProjects || countsBefore.mockSignals || countsBefore.mockAlerts || countsBefore.mockContacts) {
  console.error(JSON.stringify({ error: 'Refusing to migrate mock/demo operational data', countsBefore }, null, 2))
  process.exit(1)
}
const backupDir = path.join(root, '.local/backups')
fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 })
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const backupFile = path.join(backupDir, `pre-supabase-migration-${stamp}.json`)
fs.writeFileSync(backupFile, JSON.stringify(data, null, 2), { mode: 0o600 })
const targetStore = createSupabaseJsonStore({
  supabaseUrl: process.env.BORING_BOILER_SUPABASE_URL,
  serviceRoleKey: process.env.BORING_BOILER_SUPABASE_SERVICE_ROLE_KEY,
  appKey: process.env.BORING_BOILER_STORE_KEY || 'boring-boiler-production'
})
const existing = await targetStore.read()
const existingCounts = countStore(existing)
if ((existingCounts.projects || existingCounts.signals || existingCounts.activities || existingCounts.contacts) && process.argv.includes('--force') === false) {
  console.error(JSON.stringify({
    error: 'Target Supabase store is not empty. Re-run with --force only after backing up and confirming this overwrite is intended.',
    backupFile,
    countsBefore,
    existingCounts
  }, null, 2))
  process.exit(1)
}
await targetStore.save(data)
const after = await targetStore.read()
const countsAfter = countStore(after)
console.log(JSON.stringify({ backupFile, countsBefore, countsAfter }, null, 2))
