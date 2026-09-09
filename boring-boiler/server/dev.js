import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { loadLocalEnv } from './env.js'
import { createApp } from './app.js'
import { createStore } from './model.js'
const root = fileURLToPath(new URL('..', import.meta.url))
if (process.env.NODE_ENV === 'production' || process.env.VERCEL)
  throw new Error('Boring Boiler V1 is local development only.')
loadLocalEnv(path.join(root, '.env.local'))
const port = Number(process.env.BORING_BOILER_PORT || 5180)
const dataFile =
  process.env.BORING_BOILER_DATA_FILE || path.join(root, '.local/data.json')
const app = createApp({
  store: createStore(dataFile),
  password: process.env.BORING_BOILER_PASSWORD
})
const server = app.listen(port, '127.0.0.1')
server.on('error', (error) => {
  console.error(error.message)
  process.exit(1)
})
const vite = await createServer({
  configFile: path.join(root, 'vite.config.js'),
  server: { middlewareMode: true, ws: { server } },
  appType: 'spa'
})
app.use(vite.middlewares)
console.log(
  `Boring Boiler — private local operational workspace: http://127.0.0.1:${server.address().port}`
)
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, async () => {
    const deadline = setTimeout(() => process.exit(0), 2000)
    deadline.unref()
    server.closeAllConnections()
    server.close()
    await vite.close()
    clearTimeout(deadline)
    process.exit(0)
  })
