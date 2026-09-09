import crypto from 'node:crypto'

const eightHours = 28800
const normalizeEmail = (value) => String(value || '').trim().toLowerCase()
const safeError = (message, status = 401) => Object.assign(new Error(message), { status })

function parseCookie(header, name) {
  return new RegExp(`(?:^|;\\s*)${name}=([^;]*)(?:;|$)`).exec(header || '')?.[1]
}

function setCookie(res, name, value, maxAge, secure) {
  const parts = [
    `${name}=${value}`,
    'HttpOnly',
    secure ? 'Secure' : null,
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAge}`
  ].filter(Boolean)
  res.append('Set-Cookie', parts.join('; '))
}

export function createLocalPasswordAuth({ password, now = () => Date.now() }) {
  if (!password || password.length < 12)
    throw new Error('Local password ต้องมีอย่างน้อย 12 ตัวอักษร')
  const sessions = new Map(), attempts = new Map()
  return {
    mode: 'local-password',
    async login(req, res) {
      const key = req.ip,
        attempt = attempts.get(key)
      if (attempt && attempt.until > now() && attempt.count >= 10)
        throw safeError('ลองรหัสผ่านผิดหลายครั้ง รอ 15 นาทีแล้วลองใหม่', 429)
      const expected = crypto.createHash('sha256').update(password).digest(),
        received = crypto
          .createHash('sha256')
          .update(String(req.body?.password || ''))
          .digest()
      if (!crypto.timingSafeEqual(expected, received)) {
        attempts.set(key, {
          count: attempt?.until > now() ? attempt.count + 1 : 1,
          until: attempt?.until > now() ? attempt.until : now() + 900000
        })
        throw safeError('รหัสผ่าน local ไม่ถูกต้อง', 401)
      }
      attempts.delete(key)
      for (const [token, expiry] of sessions)
        if (expiry <= now()) sessions.delete(token)
      const token = crypto.randomBytes(32).toString('hex')
      sessions.set(token, now() + eightHours * 1000)
      setCookie(res, 'bb_local_session', token, eightHours, false)
      return { email: 'local@boring-boiler.internal' }
    },
    async requireUser(req) {
      const token = parseCookie(req.headers.cookie, 'bb_local_session')
      if (!token || !(sessions.get(token) > now()))
        throw safeError('กรุณา login เข้า private workspace ก่อน', 401)
      return { email: 'local@boring-boiler.internal' }
    },
    async logout(req, res) {
      const token = parseCookie(req.headers.cookie, 'bb_local_session')
      if (token) sessions.delete(token)
      setCookie(res, 'bb_local_session', '', 0, false)
    }
  }
}

export function createSupabaseAuth({ supabaseUrl, anonKey, allowedEmails = [] }) {
  if (!supabaseUrl || !anonKey)
    throw new Error('Supabase Auth requires BORING_BOILER_SUPABASE_URL and BORING_BOILER_SUPABASE_ANON_KEY')
  const allowed = new Set(allowedEmails.map(normalizeEmail).filter(Boolean))
  if (!allowed.size)
    throw new Error('Set BORING_BOILER_ALLOWED_EMAILS before enabling production auth')
  const base = supabaseUrl.replace(/\/$/, '')
  async function request(path, { bearer, body } = {}) {
    const response = await fetch(`${base}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        apikey: anonKey,
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    })
    const json = await response.json().catch(() => ({}))
    if (!response.ok) throw safeError(json.error_description || json.msg || 'เข้าสู่ระบบไม่สำเร็จ', response.status)
    return json
  }
  function ensureAllowed(user) {
    const email = normalizeEmail(user?.email)
    if (!allowed.has(email))
      throw safeError('บัญชีนี้ยังไม่ได้รับสิทธิ์ใช้งาน Boring Boiler', 403)
    return { id: user.id, email }
  }
  async function refresh(req, res) {
    const refreshToken = parseCookie(req.headers.cookie, 'bb_refresh')
    if (!refreshToken) throw safeError('กรุณา login เข้า private workspace ก่อน', 401)
    const session = await request('/auth/v1/token?grant_type=refresh_token', {
      body: { refresh_token: decodeURIComponent(refreshToken) }
    })
    writeSessionCookies(res, session)
    return session.access_token
  }
  function writeSessionCookies(res, session) {
    setCookie(res, 'bb_access', encodeURIComponent(session.access_token), session.expires_in || 3600, true)
    setCookie(res, 'bb_refresh', encodeURIComponent(session.refresh_token), 60 * 60 * 24 * 30, true)
  }
  return {
    mode: 'supabase',
    async login(req, res) {
      const email = normalizeEmail(req.body?.email),
        password = String(req.body?.password || '')
      if (!email || !password) throw safeError('กรอก email และ password', 400)
      if (!allowed.has(email))
        throw safeError('บัญชีนี้ยังไม่ได้รับสิทธิ์ใช้งาน Boring Boiler', 403)
      const session = await request('/auth/v1/token?grant_type=password', {
        body: { email, password }
      })
      const user = ensureAllowed(session.user)
      writeSessionCookies(res, session)
      return user
    },
    async requireUser(req, res) {
      let access = parseCookie(req.headers.cookie, 'bb_access')
      if (!access) access = await refresh(req, res)
      try {
        return ensureAllowed(await request('/auth/v1/user', { bearer: decodeURIComponent(access) }))
      } catch (error) {
        if (error.status !== 401) throw error
        const refreshed = await refresh(req, res)
        return ensureAllowed(await request('/auth/v1/user', { bearer: refreshed }))
      }
    },
    async logout(req, res) {
      const access = parseCookie(req.headers.cookie, 'bb_access')
      if (access) await request('/auth/v1/logout', { bearer: decodeURIComponent(access), body: {} }).catch(() => {})
      setCookie(res, 'bb_access', '', 0, true)
      setCookie(res, 'bb_refresh', '', 0, true)
    }
  }
}
