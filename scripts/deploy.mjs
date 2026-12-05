// Lädt dist/ per FTP nach REMOTE_BASE_DIR (Muster aus familieninsel).
import { Client } from 'basic-ftp'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const envPath = join(root, '.env.deploy')
if (!existsSync(envPath)) {
  console.error('Fehler: .env.deploy fehlt. .env.deploy.example kopieren und ausfüllen.')
  process.exit(1)
}
process.loadEnvFile(envPath)

const { FTP_HOST = '', FTP_USER = '', FTP_PASSWORD = '', REMOTE_BASE_DIR = '', PUBLIC_APP_URL = '' } = process.env
const port = Number(process.env.FTP_PORT ?? '21')
const secure = (process.env.FTP_SECURE ?? 'true') === 'true'

const fail = (msg) => { console.error(`Deployment abgebrochen: ${msg}`); process.exit(1) }

// Sicherheitsnetz: niemals außerhalb des eigenen App-Ordners schreiben.
if (!REMOTE_BASE_DIR.endsWith('/apps/Spiele')) fail('REMOTE_BASE_DIR muss auf "/apps/Spiele" enden.')
if (!FTP_PASSWORD) fail('FTP_PASSWORD ist leer.')

const distDir = join(root, 'dist')
if (!existsSync(join(distDir, 'index.html'))) fail('dist/ fehlt. Vorher "npm run build" ausführen.')

console.log(`Ziel: ${FTP_HOST}:${port}${REMOTE_BASE_DIR}`)
const client = new Client()
try {
  await client.access({ host: FTP_HOST, user: FTP_USER, password: FTP_PASSWORD, port, secure })
  await client.ensureDir(REMOTE_BASE_DIR)
  // Alte gehashte Bundles wegräumen, damit der Ordner nicht vollläuft.
  await client.removeDir('assets').catch(() => {})
  await client.cd(REMOTE_BASE_DIR)
  await client.uploadFromDir(distDir)
  console.log('Deployment abgeschlossen.')
  if (PUBLIC_APP_URL) console.log(`URL: ${PUBLIC_APP_URL}`)
} catch (error) {
  console.error('Deployment fehlgeschlagen:', error.message ?? error)
  process.exitCode = 1
} finally {
  client.close()
}
