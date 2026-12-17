import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const outRoot = path.join(root, 'electron-resources')
const outServer = path.join(outRoot, 'server')
const outFrontend = path.join(outRoot, 'frontend')

function rmrf(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  fs.cpSync(src, dest, { recursive: true, force: true })
}

console.log('Preparing electron-resources…')
rmrf(outRoot)
fs.mkdirSync(outServer, { recursive: true })

const dist = path.join(root, 'dist')
if (!fs.existsSync(path.join(dist, 'index.html'))) {
  throw new Error('Missing dist/index.html — run "npm run build" first')
}
copyDir(dist, outFrontend)

const serverEntry = path.join(root, 'server', 'src', 'index.js')
const bundled = path.join(outServer, 'index.cjs')

console.log('Bundling backend with esbuild…')
await esbuild.build({
  entryPoints: [serverEntry],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  outfile: bundled,
  packages: 'bundle',
  // Replace ESM-only helpers so the CJS bundle can boot under Electron's Node.
  inject: [],
  logLevel: 'info',
  plugins: [
    {
      name: 'strip-import-meta',
      setup(build) {
        build.onLoad({ filter: /server[\\/]src[\\/]index\.js$/ }, async (args) => {
          let source = await fs.promises.readFile(args.path, 'utf8')
          source = source
            .replace(
              /import\s+\{\s*fileURLToPath\s*\}\s+from\s+['"]node:url['"]\s*\n?/,
              '',
            )
            .replace(
              /const\s+__filename\s*=\s*fileURLToPath\(import\.meta\.url\)\s*\n?/,
              '',
            )
            .replace(
              /const\s+__dirname\s*=\s*path\.dirname\(__filename\)\s*\n?/,
              "const __dirname = require('node:path').dirname(__filename)\n",
            )
          // In CJS bundles esbuild provides __filename.
          return { contents: source, loader: 'js' }
        })
      },
    },
  ],
})

const envSrc = path.join(root, 'server', '.env')
if (fs.existsSync(envSrc)) {
  fs.copyFileSync(envSrc, path.join(outServer, '.env'))
  console.log('Copied server/.env')
} else {
  console.warn('Warning: server/.env not found — auth/DB will fail in packaged app')
}

console.log('electron-resources ready.')
