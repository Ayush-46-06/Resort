import path from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

/**
 * Local dev plugin that mirrors Vercel production routing 1-to-1:
 *   /api/admin/* -> api/admin.js
 *   /api/*       -> api/index.js
 * Total Vercel Serverless Functions = 2 (well within Hobby plan's 12-function limit!).
 */
function localVercelApiPlugin() {
  return {
    name: 'local-vercel-api',
    configResolved(config) {
      const env = loadEnv(config.mode, process.cwd(), '')
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value
        }
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next()
        }

        const cleanPath = req.url.split('?')[0]
        const targetFile =
          cleanPath === '/api/admin' || cleanPath.startsWith('/api/admin/')
            ? 'api/admin.js'
            : 'api/index.js'
        const candidate = path.resolve(process.cwd(), targetFile)

        try {
          const mod = await import(`${pathToFileURL(candidate).href}?t=${Date.now()}`)
          await mod.default(req, res)
        } catch (err) {
          console.error('[local-api-error]', cleanPath, err)
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Internal server error' }))
          }
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localVercelApiPlugin()],
})
