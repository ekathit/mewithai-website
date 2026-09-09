import { createApp } from '../server/app.js'
import { createSupabaseJsonStore } from '../server/supabase-store.js'

const store = createSupabaseJsonStore({
  supabaseUrl: process.env.BORING_BOILER_SUPABASE_URL,
  serviceRoleKey: process.env.BORING_BOILER_SUPABASE_SERVICE_ROLE_KEY,
  appKey: process.env.BORING_BOILER_STORE_KEY || 'boring-boiler-production'
})

export default createApp({
  store,
  authMode: 'supabase',
  production: true
})
