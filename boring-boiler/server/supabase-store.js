import { emptyStore } from './model.js'
import { upgradeStore } from './intelligence-model.js'

function assertConfig({ supabaseUrl, serviceRoleKey }) {
  if (!supabaseUrl || !serviceRoleKey)
    throw new Error('Supabase store requires BORING_BOILER_SUPABASE_URL and BORING_BOILER_SUPABASE_SERVICE_ROLE_KEY')
}

export function createSupabaseJsonStore({
  supabaseUrl,
  serviceRoleKey,
  appKey = 'boring-boiler-production'
}) {
  assertConfig({ supabaseUrl, serviceRoleKey })
  const base = supabaseUrl.replace(/\/$/, ''),
    headers = {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json'
    }
  async function request(path, options = {}) {
    const response = await fetch(`${base}/rest/v1/${path}`, {
      ...options,
      headers: { ...headers, ...(options.headers || {}) }
    })
    const text = await response.text()
    const body = text ? JSON.parse(text) : null
    if (!response.ok)
      throw new Error(body?.message || body?.hint || 'Supabase database request failed')
    return body
  }
  return {
    async read() {
      const rows = await request(
        `boring_boiler_store?app_key=eq.${encodeURIComponent(appKey)}&select=payload&limit=1`
      )
      if (!rows.length) return emptyStore()
      return upgradeStore(rows[0].payload)
    },
    async save(data) {
      const upgraded = upgradeStore(data)
      await request('boring_boiler_store?on_conflict=app_key', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ app_key: appKey, payload: upgraded })
      })
    }
  }
}
