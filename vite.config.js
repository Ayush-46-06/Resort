import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

/**
 * Local dev plugin that mounts Vercel Serverless Functions (/api/*.js)
 * directly inside `npm run dev` and loads .env variables into process.env.
 */
function localVercelApiPlugin() {
  return {
    name: 'local-vercel-api',
    configResolved(config) {
      // Load ALL .env vars (including non-VITE_ secrets) for local /api/* handlers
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

        const cleanPath = req.url.split('?')[0].replace(/^\/+/, '').replace(/\/+$/, '')
        const candidate = path.resolve(process.cwd(), `${cleanPath}.js`)
        const apiRoot = path.resolve(process.cwd(), 'api')

        if (!candidate.startsWith(apiRoot) || !fs.existsSync(candidate)) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: `API route /${cleanPath} not found` }))
          return
        }

        try {
          const mod = await import(`${pathToFileURL(candidate).href}?t=${Date.now()}`)
          const handler = mod.default
          if (typeof handler !== 'function') {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Invalid API handler export' }))
            return
          }
          await handler(req, res)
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
