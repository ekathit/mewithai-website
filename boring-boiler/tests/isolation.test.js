import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

test(
  'Vite cannot serve local records, secrets, backend source or store files',
  { timeout: 20000 },
  async (t) => {
    const child = spawn(
      process.execPath,
      [fileURLToPath(new URL('../server/dev.js', import.meta.url))],
      {
        env: {
          ...process.env,
          NODE_ENV: 'development',
          BORING_BOILER_PASSWORD: 'isolation-test-password',
          BORING_BOILER_PORT: '0'
        },
        stdio: ['ignore', 'pipe', 'pipe']
      }
    )
    t.after(() => {
      child.kill('SIGTERM')
    })
    const base = await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('Local server startup timed out')),
        10000
      )
      child.stdout.on('data', (chunk) => {
        const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)
        if (match) {
          clearTimeout(timeout)
          resolve(match[0])
        }
      })
      child.once('exit', (code) => {
        clearTimeout(timeout)
        reject(new Error(`Server exited: ${code}`))
      })
      child.stderr.resume()
    })
    const get = (url) => fetch(url, { signal: AbortSignal.timeout(5000) })
    assert.equal((await get(base)).status, 200)
    assert.equal((await get(base + '/src/styles.css')).status, 200)
    const root = fileURLToPath(new URL('..', import.meta.url)).replace(
      /\/$/,
      ''
    )
    for (const route of [
      '/.local/data.json',
      '/.local/data.json?raw',
      '/.env.local',
      '/server/model.js',
      '/server/app.js',
      '/docs/PRIVILEGE-EVIDENCE.md',
      '/INTELLIGENCE-SPECIFICATION.md',
      '/@fs' + root + '/.local/data.json',
      '/@fs' + root + '/../data/store.local.json',
      '/@fs' + root + '/../.env'
    ]) {
      const res = await get(base + route)
      assert.equal(res.status, 403, `Should block ${route}`)
    }
  }
)
