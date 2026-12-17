import { app, BrowserWindow, dialog, shell } from 'electron'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = Number(process.env.PORT || 4000)
const APP_URL = `http://127.0.0.1:${PORT}`
const START_URL = process.env.ELECTRON_START_URL || APP_URL
const SKIP_BACKEND = process.env.SKIP_BACKEND === '1'
const isDev = !app.isPackaged

let mainWindow = null
let serverProcess = null
let shuttingDown = false
let backendLog = ''

function appendBackendLog(chunk) {
  const text = String(chunk)
  backendLog = `${backendLog}${text}`.slice(-4000)
  const line = text.trimEnd()
  if (line) console.log(`[backend] ${line}`)
}

function resolveServerEntry() {
  if (app.isPackaged) {
    const bundled = path.join(process.resourcesPath, 'server', 'index.cjs')
    if (fs.existsSync(bundled)) return bundled
    return path.join(process.resourcesPath, 'server', 'src', 'index.js')
  }
  return path.join(__dirname, '..', 'server', 'src', 'index.js')
}

function resolveServerCwd() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'server')
  }
  return path.join(__dirname, '..', 'server')
}

function resolveFrontendDist() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'frontend')
  }
  return path.join(__dirname, '..', 'dist')
}

function resolveEnvFile() {
  const packaged = path.join(process.resourcesPath, 'server', '.env')
  const local = path.join(__dirname, '..', 'server', '.env')
  if (app.isPackaged && fs.existsSync(packaged)) return packaged
  if (fs.existsSync(local)) return local
  return null
}

function waitForUrl(url, timeoutMs = 60000) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume()
        if (res.statusCode && res.statusCode < 500) {
          resolve()
          return
        }
        retry()
      })
      req.on('error', retry)
      req.setTimeout(1500, () => {
        req.destroy()
        retry()
      })
    }

    const retry = () => {
      if (Date.now() - started > timeoutMs) {
        reject(new Error(`Timed out waiting for ${url}`))
        return
      }
      setTimeout(attempt, 400)
    }

    attempt()
  })
}

function startBackend() {
  const entry = resolveServerEntry()
  const cwd = resolveServerCwd()
  const frontendDist = resolveFrontendDist()
  const envFile = resolveEnvFile()
  if (!fs.existsSync(entry)) {
    throw new Error(`Backend entry not found:\n${entry}`)
  }
  // Packaged builds use a single esbuild bundle (no node_modules required).
  // Dev/unpackaged still runs server/src via the project node_modules.

  const shouldServeFrontend = !process.env.ELECTRON_START_URL
  if (shouldServeFrontend && !fs.existsSync(path.join(frontendDist, 'index.html'))) {
    throw new Error(
      `Frontend build not found at:\n${frontendDist}\n\nRun "npm run build" first, or use "npm run electron:dev".`,
    )
  }

  const env = {
    ...process.env,
    PORT: String(PORT),
    SERVE_FRONTEND: shouldServeFrontend ? '1' : '0',
    FRONTEND_DIST: frontendDist,
    ELECTRON_RUN: '1',
    ELECTRON_RUN_AS_NODE: '1',
  }

  if (envFile) {
    env.DOTENV_CONFIG_PATH = envFile
  }

  backendLog = ''
  // Use Electron's Node runtime so packaged installs don't need a system Node.
  serverProcess = spawn(process.execPath, [entry], {
    cwd,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })

  serverProcess.stdout?.on('data', appendBackendLog)
  serverProcess.stderr?.on('data', appendBackendLog)

  serverProcess.on('exit', (code, signal) => {
    console.log(`[backend] exited code=${code} signal=${signal}`)
    serverProcess = null
    if (!shuttingDown && mainWindow && !mainWindow.isDestroyed()) {
      dialog.showErrorBox(
        'Backend stopped',
        `The PentaPOS backend process stopped unexpectedly (code ${code}).\n\n${backendLog.slice(-1200) || 'No backend log captured.'}`,
      )
    }
  })

  return serverProcess
}

function stopBackend() {
  if (!serverProcess) return
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(serverProcess.pid), '/f', '/t'], {
        windowsHide: true,
        stdio: 'ignore',
      })
    } else {
      serverProcess.kill('SIGTERM')
    }
  } catch {
    /* ignore */
  }
  serverProcess = null
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    show: false,
    backgroundColor: '#0b1f33',
    title: 'K-Yar Electronics · PentaPOS',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  await mainWindow.loadURL(START_URL)

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

async function bootstrap() {
  try {
    if (!SKIP_BACKEND) {
      startBackend()
      await waitForUrl(`${APP_URL}/api/health`)
    } else {
      await waitForUrl(`${APP_URL}/api/health`)
    }

    if (START_URL !== APP_URL) {
      await waitForUrl(START_URL)
    }

    await createWindow()
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    const detail = backendLog.trim()
      ? `\n\nBackend log:\n${backendLog.slice(-1500)}`
      : ''
    dialog.showErrorBox(
      'PentaPOS failed to start',
      `${message}${detail}\n\nDev mode: ${isDev ? 'yes' : 'no'}\nPort: ${PORT}`,
    )
    stopBackend()
    app.quit()
  }
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    void bootstrap()
  })

  app.on('before-quit', () => {
    shuttingDown = true
    stopBackend()
  })

  app.on('window-all-closed', () => {
    shuttingDown = true
    stopBackend()
    if (process.platform !== 'darwin') app.quit()
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void bootstrap()
    }
  })
}
