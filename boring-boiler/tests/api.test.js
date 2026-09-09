import test from 'node:test'
import http from 'node:http'
import assert from 'node:assert/strict'
import { createApp } from '../server/app.js'
import { seed } from './fixtures/mock-data.js'
async function fixture(t) {
  let data = seed(),
    time = Date.now()
  const app = createApp({
    store: {
      read: () => structuredClone(data),
      save: (d) => {
        data = d
      }
    },
    password: 'test-only-long-password',
    now: () => time
  })
  const server = app.listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  t.after(
    () =>
      new Promise((r) => {
        server.close(r)
        server.closeAllConnections()
      })
  )
  const base = `http://127.0.0.1:${server.address().port}`
  let cookie = ''
  const request = (url, body, method = 'POST', extra = {}) =>
    fetch(base + url, {
      ...(body === undefined ? {} : { method, body: JSON.stringify(body) }),
      headers: {
        'Content-Type': 'application/json',
        Origin: base,
        Cookie: cookie,
        ...extra
      }
    })
  async function login() {
    const res = await request('/api/login', {
      password: 'test-only-long-password'
    })
    cookie = res.headers.get('set-cookie').split(';')[0]
    return res
  }
  return {
    request,
    login,
    base,
    advance: (ms) => {
      time += ms
    }
  }
}
test('private reads and writes require authentication; cookies are httpOnly and expire', async (t) => {
  const f = await fixture(t)
  assert.equal((await f.request('/api/data')).status, 401)
  assert.equal(
    (
      await f.request(
        '/api/projects/project-1',
        { stage: 'WON', relationship_status: 'NONE' },
        'PATCH'
      )
    ).status,
    401
  )
  assert.equal(
    (await f.request('/api/login', { password: 'wrong' })).status,
    401
  )
  const res = await f.login()
  assert.match(res.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/)
  assert.equal((await f.request('/api/data')).status, 200)
  f.advance(28800001)
  assert.equal((await f.request('/api/data')).status, 401)
})
test('reject foreign hosts/origins and invalidate sessions on logout', async (t) => {
  const f = await fixture(t)
  await f.login()
  assert.equal(
    (
      await f.request('/api/logout', {}, 'POST', {
        Origin: 'https://evil.example'
      })
    ).status,
    403
  )
  const hostStatus = await new Promise((resolve, reject) => {
    const req = http.get(
      f.base + '/api/data',
      { headers: { Host: 'evil.example' } },
      (res) => {
        res.resume()
        resolve(res.statusCode)
      }
    )
    req.on('error', reject)
  })
  assert.equal(hostStatus, 403)
  assert.equal((await f.request('/api/logout', {})).status, 200)
  assert.equal((await f.request('/api/data')).status, 401)
})
test('activity, snooze, dismiss, reopen, and stage updates persist with validation', async (t) => {
  const f = await fixture(t)
  await f.login()
  assert.equal(
    (
      await f.request(
        '/api/alerts/alert-1',
        { action: 'snooze', days: 9 },
        'PATCH'
      )
    ).status,
    400
  )
  let res = await f.request(
    '/api/alerts/alert-1',
    { action: 'snooze', days: 7 },
    'PATCH'
  )
  assert.equal((await res.json()).alerts[0].status, 'SNOOZED')
  res = await f.request('/api/alerts/alert-1', { action: 'dismiss' }, 'PATCH')
  assert.equal((await res.json()).alerts[0].status, 'DISMISSED')
  res = await f.request('/api/alerts/alert-1', { action: 'reopen' }, 'PATCH')
  assert.equal((await res.json()).alerts[0].status, 'OPEN')
  res = await f.request('/api/projects/project-1/activities', {
    type: 'Called',
    note: 'Scope discussed'
  })
  assert.equal((await res.json()).projects[0].relationship_status, 'CONTACTED')
  assert.equal(
    (
      await f.request(
        '/api/projects/project-1',
        { stage: 'INVALID', relationship_status: 'NONE' },
        'PATCH'
      )
    ).status,
    400
  )
  res = await f.request(
    '/api/projects/project-8',
    { stage: 'CONTACT_NOW', relationship_status: 'CONTACTED' },
    'PATCH'
  )
  const d = await res.json()
  assert.equal(d.projects[7].stage, 'CONTACT_NOW')
  assert.equal(d.alerts[0].type, 'STAGE_CHANGE')
  assert.equal(
    (
      await f.request('/api/projects/nope/activities', {
        type: 'Note',
        note: 'Test'
      })
    ).status,
    404
  )
})
test('login attempts are limited and reset after the cooldown', async (t) => {
  const f = await fixture(t)
  for (let i = 0; i < 10; i++)
    assert.equal(
      (await f.request('/api/login', { password: 'no' })).status,
      401
    )
  assert.equal(
    (await f.request('/api/login', { password: 'test-only-long-password' }))
      .status,
    429
  )
  f.advance(900001)
  assert.equal((await f.login()).status, 200)
})
test('briefing snooze covers all actionable alerts belonging to the project', async (t) => {
  const f = await fixture(t)
  await f.login()
  await f.request(
    '/api/projects/project-1',
    { stage: 'WATCHING', relationship_status: 'NONE' },
    'PATCH'
  )
  await f.request(
    '/api/projects/project-1',
    { stage: 'CONTACT_NOW', relationship_status: 'NONE' },
    'PATCH'
  )
  const res = await f.request('/api/projects/project-1/snooze', { days: 7 })
  const d = await res.json(),
    alerts = d.alerts.filter((a) => a.project_id === 'project-1')
  assert.equal(alerts.length, 2)
  assert.ok(alerts.every((a) => a.status === 'SNOOZED'))
  assert.equal(
    d.alerts.find((a) => a.project_id === 'project-2').status,
    'OPEN'
  )
})

test('session endpoint is safe before login and export is protected', async (t) => {
  const f = await fixture(t)
  let res = await f.request('/api/session', undefined, 'GET')
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), {
    authenticated: false,
    authMode: 'local-password'
  })
  assert.equal((await f.request('/api/export', undefined, 'GET')).status, 401)
  await f.login()
  res = await f.request('/api/export', undefined, 'GET')
  assert.equal(res.status, 200)
  assert.match(res.headers.get('content-disposition'), /boring-boiler-export-/)
  assert.equal((await res.json()).projects.length, 12)
})

test('cron endpoint requires its own secret and does not require user session', async (t) => {
  const previous = process.env.BORING_BOILER_CRON_SECRET
  process.env.BORING_BOILER_CRON_SECRET = 'cron-test-secret'
  t.after(() => {
    if (previous === undefined) delete process.env.BORING_BOILER_CRON_SECRET
    else process.env.BORING_BOILER_CRON_SECRET = previous
  })
  const f = await fixture(t)
  assert.equal((await f.request('/api/cron/weekly-scan', undefined, 'GET')).status, 403)
  const res = await f.request('/api/cron/weekly-scan', undefined, 'GET', {
    Authorization: 'Bearer cron-test-secret'
  })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'not_configured')
})

test('production-style auth object protects data and rejects unauthorized users', async (t) => {
  let data = seed(), authorized = false
  const auth = {
    mode: 'supabase',
    async login(req, res) {
      if (req.body.email !== 'ekathit@example.com') {
        const err = new Error('บัญชีนี้ยังไม่ได้รับสิทธิ์ใช้งาน Boring Boiler')
        err.status = 403
        throw err
      }
      authorized = true
      res.append('Set-Cookie', 'bb_access=test; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=3600')
      return { email: req.body.email }
    },
    async requireUser() {
      if (!authorized) {
        const err = new Error('กรุณา login ก่อน')
        err.status = 401
        throw err
      }
      return { email: 'ekathit@example.com' }
    },
    async logout() {
      authorized = false
    }
  }
  const app = createApp({
    store: { read: () => structuredClone(data), save: (d) => (data = d) },
    auth,
    production: true,
    allowedHosts: ['boring-boiler.mewithai.store', '127.0.0.1']
  })
  const server = app.listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  t.after(() => new Promise((r) => {
    server.close(r)
    server.closeAllConnections()
  }))
  const base = `http://127.0.0.1:${server.address().port}`
  const request = (url, body, method = 'POST') => fetch(base + url, {
    ...(body === undefined ? {} : { method, body: JSON.stringify(body) }),
    headers: {
      'Content-Type': 'application/json',
      Host: 'boring-boiler.mewithai.store'
    }
  })
  assert.equal((await request('/api/data', undefined, 'GET')).status, 401)
  assert.equal((await request('/api/login', { email: 'other@example.com', password: 'x' })).status, 403)
  assert.equal((await request('/api/login', { email: 'ekathit@example.com', password: 'x' })).status, 200)
  assert.equal((await request('/api/data', undefined, 'GET')).status, 200)
})
