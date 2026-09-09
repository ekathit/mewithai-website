import crypto from 'node:crypto'
import express from 'express'
import { createLocalPasswordAuth, createSupabaseAuth } from './auth.js'
import { addActivity, STAGES, RELATIONSHIPS, isOpen } from './model.js'

const productionHostPattern = /^([a-z0-9-]+\.)*mewithai\.store$/i
const localHostPattern = /^(127\.0\.0\.1|localhost)(:\d+)?$/

function parseList(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function isAllowedHost(host, { production, allowedHosts }) {
  if (!production) return localHostPattern.test(host || '')
  const bare = String(host || '').replace(/:\d+$/, '')
  return allowedHosts.includes(bare) || productionHostPattern.test(bare) || bare.endsWith('.vercel.app')
}

function sameOriginOrSafe(req) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true
  const origin = req.headers.origin
  if (!origin) return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

function createAuthFromEnv({ authMode, password, now }) {
  if (authMode === 'supabase') {
    return createSupabaseAuth({
      supabaseUrl: process.env.BORING_BOILER_SUPABASE_URL,
      anonKey: process.env.BORING_BOILER_SUPABASE_ANON_KEY,
      allowedEmails: parseList(process.env.BORING_BOILER_ALLOWED_EMAILS)
    })
  }
  return createLocalPasswordAuth({ password, now })
}

async function readStore(store) {
  return await store.read()
}
async function saveStore(store, data) {
  return await store.save(data)
}

export function createApp({
  store,
  password,
  now = () => Date.now(),
  auth,
  authMode = process.env.BORING_BOILER_AUTH_MODE || 'local-password',
  production = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
  allowedHosts = parseList(process.env.BORING_BOILER_ALLOWED_HOSTS)
}) {
  auth ||= createAuthFromEnv({ authMode, password, now })
  const app = express()
  app.use((req, res, next) => {
    if (!isAllowedHost(req.headers.host, { production, allowedHosts }))
      return res.status(403).json({ error: 'Host นี้ไม่ได้รับอนุญาตให้เปิด Boring Boiler' })
    res.set('X-Robots-Tag', 'noindex, nofollow')
    res.set('Cache-Control', 'no-store')
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('X-Frame-Options', 'DENY')
    res.set('Referrer-Policy', 'no-referrer')
    if (!sameOriginOrSafe(req))
      return res.status(403).json({ error: 'Request origin ไม่ตรงกับ private workspace' })
    next()
  })
  app.use(express.json({ limit: '32kb' }))
  app.get('/api/session', async (req, res) => {
    try {
      const user = await auth.requireUser(req, res)
      res.json({ authenticated: true, authMode: auth.mode, email: user.email })
    } catch {
      res.json({ authenticated: false, authMode: auth.mode })
    }
  })
  app.post('/api/login', async (req, res, next) => {
    try {
      const user = await auth.login(req, res)
      res.json({ authenticated: true, authMode: auth.mode, email: user.email })
    } catch (error) {
      next(error)
    }
  })
  app.get('/api/cron/weekly-scan', async (req, res) => {
    const expected = process.env.BORING_BOILER_CRON_SECRET
    if (!expected || req.headers.authorization !== `Bearer ${expected}`)
      return res.status(403).json({ error: 'Cron endpoint requires a valid secret' })
    res.json({
      ok: true,
      status: 'not_configured',
      message: 'Weekly scan runtime is not implemented yet; no AI/search calls were made.'
    })
  })
  app.use('/api', async (req, res, next) => {
    if (req.path === '/session' || req.path === '/login') return next()
    try {
      req.user = await auth.requireUser(req, res)
      next()
    } catch (error) {
      res.status(error.status || 401).json({ error: error.message || 'กรุณา login ก่อน' })
    }
  })
  app.post('/api/logout', async (req, res, next) => {
    try {
      await auth.logout(req, res)
      res.json({ ok: true })
    } catch (error) {
      next(error)
    }
  })
  app.get('/api/data', async (_req, res, next) => {
    try {
      res.json(await readStore(store))
    } catch (error) {
      next(error)
    }
  })
  app.get('/api/export', async (_req, res, next) => {
    try {
      const data = await readStore(store)
      res.set('Content-Type', 'application/json')
      res.set('Content-Disposition', `attachment; filename=boring-boiler-export-${new Date(now()).toISOString().slice(0, 10)}.json`)
      res.send(JSON.stringify(data, null, 2))
    } catch (error) {
      next(error)
    }
  })
  app.post('/api/projects/:id/activities', async (req, res, next) => {
    try {
      const data = await readStore(store)
      if (!data.projects.some((p) => p.id === req.params.id))
        return res.status(404).json({ error: 'ไม่พบโครงการ' })
      addActivity(data, req.params.id, req.body, now())
      await saveStore(store, data)
      res.json(data)
    } catch (error) {
      if (error.message?.startsWith('ไม่') || error.message?.includes('เลือก') || error.message?.includes('วันที่'))
        return res.status(400).json({ error: error.message })
      next(error)
    }
  })
  app.patch('/api/projects/:id', async (req, res, next) => {
    try {
      const data = await readStore(store),
        project = data.projects.find((p) => p.id === req.params.id)
      if (!project) return res.status(404).json({ error: 'ไม่พบโครงการ' })
      const { stage, relationship_status } = req.body || {}
      if (!STAGES.includes(stage) || !RELATIONSHIPS.includes(relationship_status))
        return res.status(400).json({ error: 'Stage หรือความสัมพันธ์ไม่ถูกต้อง' })
      if (
        stage !== project.stage &&
        (stage === 'CONTACT_NOW' ||
          (project.stage === 'DORMANT' && !['WON', 'LOST'].includes(stage)))
      ) {
        data.alerts.unshift({
          id: crypto.randomUUID(),
          project_id: project.id,
          type: 'STAGE_CHANGE',
          title: `โครงการขยับจาก ${project.stage.replaceAll('_', ' ')} เป็น ${stage.replaceAll('_', ' ')} ควร review action ถัดไป`,
          status: 'OPEN',
          snoozed_until: null,
          created_at: new Date(now()).toISOString()
        })
      }
      Object.assign(project, {
        stage,
        relationship_status,
        updated_at: new Date(now()).toISOString()
      })
      await saveStore(store, data)
      res.json(data)
    } catch (error) {
      next(error)
    }
  })
  app.post('/api/projects/:id/snooze', async (req, res, next) => {
    try {
      const data = await readStore(store)
      if (!data.projects.some((p) => p.id === req.params.id))
        return res.status(404).json({ error: 'ไม่พบโครงการ' })
      if (![1, 7, 30].includes(req.body?.days))
        return res.status(400).json({ error: 'เลือกพัก alert ได้ 1, 7 หรือ 30 วัน' })
      data.alerts
        .filter((a) => a.project_id === req.params.id && isOpen(a, now()))
        .forEach((a) => {
          a.status = 'SNOOZED'
          a.snoozed_until = new Date(now() + req.body.days * 86400000).toISOString()
        })
      await saveStore(store, data)
      res.json(data)
    } catch (error) {
      next(error)
    }
  })
  app.patch('/api/alerts/:id', async (req, res, next) => {
    try {
      const data = await readStore(store),
        alert = data.alerts.find((a) => a.id === req.params.id)
      if (!alert) return res.status(404).json({ error: 'ไม่พบ alert' })
      const { action, days } = req.body || {}
      if (
        !['dismiss', 'snooze', 'reopen'].includes(action) ||
        (action === 'snooze' && ![1, 7, 30].includes(days))
      )
        return res.status(400).json({ error: 'Action ของ alert ไม่ถูกต้อง' })
      alert.status = { dismiss: 'DISMISSED', snooze: 'SNOOZED', reopen: 'OPEN' }[action]
      alert.snoozed_until = action === 'snooze' ? new Date(now() + days * 86400000).toISOString() : null
      await saveStore(store, data)
      res.json(data)
    } catch (error) {
      next(error)
    }
  })
  app.use('/api', (_req, res) => res.status(404).json({ error: 'ไม่พบ API endpoint นี้' }))
  app.use((err, _req, res, _next) => {
    if (err.status && err.status < 500)
      return res.status(err.status).json({ error: err.message })
    console.error(err.message)
    res.status(500).json({ error: 'ระบบ private workspace มีปัญหาชั่วคราว' })
  })
  return app
}
