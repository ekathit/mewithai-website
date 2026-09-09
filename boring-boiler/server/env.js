import fs from 'node:fs'

export function loadLocalEnv(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue
    const index = trimmed.indexOf('=')
    const key = trimmed.slice(0, index).trim()
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, '')
    if (!key || process.env[key] !== undefined) continue
    process.env[key] = value
  }
}
