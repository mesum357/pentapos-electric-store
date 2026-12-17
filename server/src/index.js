import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertSecureEnv } from './config/env.js'
import authRoutes from './routes/auth.js'
import catalogRoutes from './routes/catalog.js'
import dashboardRoutes from './routes/dashboard.js'
import expenseRoutes from './routes/expenses.js'
import salesRoutes from './routes/sales.js'
import settingsRoutes from './routes/settings.js'
import stockRoutes from './routes/stock.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({
  path: process.env.DOTENV_CONFIG_PATH || path.join(__dirname, '..', '.env'),
})

assertSecureEnv()

const app = express()
const port = Number(process.env.PORT || 4000)

app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'pentapos-api' })
})

app.use('/api/auth', authRoutes)
app.use('/api/catalog', catalogRoutes)
app.use('/api/sales', salesRoutes)
app.use('/api/stock', stockRoutes)
app.use('/api/expenses', expenseRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/dashboard', dashboardRoutes)

const serveFrontend = process.env.SERVE_FRONTEND === '1'
const frontendDist =
  process.env.FRONTEND_DIST || path.join(__dirname, '..', '..', 'dist')

if (serveFrontend && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist))
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'))
  })
  console.log(`Serving frontend from ${frontendDist}`)
}

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ message: 'Unexpected server error' })
})

app.listen(port, '127.0.0.1', () => {
  console.log(`PentaPOS API running on http://127.0.0.1:${port}`)
})
