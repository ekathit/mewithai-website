import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createStore } from './model.js'
import { countStore } from './store-report.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const source = process.env.BORING_BOILER_DATA_FILE || path.join(root, '.local/data.json')
const outDir = process.env.BORING_BOILER_EXPORT_DIR || path.join(root, '.local/backups')
const data = createStore(source).read()
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
fs.mkdirSync(outDir, { recursive: true, mode: 0o700 })
const outFile = path.join(outDir, `boring-boiler-export-${stamp}.json`)
fs.writeFileSync(outFile, JSON.stringify(data, null, 2), { mode: 0o600 })
console.log(JSON.stringify({ exportFile: outFile, counts: countStore(data) }, null, 2))
