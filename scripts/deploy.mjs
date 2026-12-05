// Lädt deploy/ per FTP nach REMOTE_BASE_DIR. Die Server-Datenbank (api/storage) wird nie angefasst.
import { Client } from 'basic-ftp'
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = process.cwd()
const envPath = join(root, '.env.deploy')
if (!existsSync(envPath)) {
  console.error('Fehler: .env.deploy fehlt. .env.deploy.example kopieren und ausfüllen (siehe README).')
  process.exit(1)
}
process.loadEnvFile(envPath)

const env = process.env
const remoteDir = (env.REMOTE_BASE_DIR ?? '').replace(/\/+$/, '')
const appUrl = env.PUBLIC_APP_URL ?? ''
const fail = (msg) => { console.error(`Deployment abgebrochen: ${msg}`); process.exit(1) }

// Sicherheitsnetz: nie in ein Wurzelverzeichnis schreiben.
if (remoteDir.split('/').filter(Boolean).length < 2) fail('REMOTE_BASE_DIR ist zu kurz (mindestens zwei Ebenen, z. B. /html/spiele).')
if (!env.FTP_PASSWORD) fail('FTP_PASSWORD ist leer.')
const deployDir = join(root, 'deploy')
if (!existsSync(join(deployDir, 'index.html'))) fail('deploy/ fehlt. "npm run deploy" baut es automatisch (predeploy).')

const client = new Client()
try {
  await client.access({
    host: env.FTP_HOST, user: env.FTP_USER, password: env.FTP_PASSWORD,
    port: Number(env.FTP_PORT ?? 21), secure: (env.FTP_SECURE ?? 'true') === 'true',
  })
  console.log(`Ziel: ${env.FTP_HOST}${remoteDir}`)
  await client.ensureDir(remoteDir)
  // Alte gehashte Frontend-Bundles wegräumen, damit der Ordner nicht vollläuft.
  await client.removeDir(`${remoteDir}/assets`).catch(() => {})
  await client.cd(remoteDir)
  await client.uploadFromDir(deployDir)
  console.log('Upload fertig.')

  // Optional: alten Ordner (z. B. /apps/Spiele) auf die neue Adresse umleiten.
  const legacy = (env.LEGACY_REDIRECT_DIR ?? '').replace(/\/+$/, '')
  if (legacy && appUrl && legacy !== remoteDir && legacy.split('/').filter(Boolean).length >= 2) {
    const tmp = mkdtempSync(join(tmpdir(), 'spiele-redirect-'))
    const target = new URL(appUrl).pathname
    writeFileSync(join(tmp, '.htaccess'), `RewriteEngine On\nRewriteRule ^(.*)$ ${target}$1 [R=301,L]\n`)
    writeFileSync(join(tmp, 'index.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${appUrl}"><a href="${appUrl}">Weiter</a>\n`)
    await client.ensureDir(legacy)
    for (const old of ['favicon.svg', 'manifest.webmanifest']) await client.remove(`${legacy}/${old}`).catch(() => {})
    await client.removeDir(`${legacy}/assets`).catch(() => {})
    await client.cd(legacy)
    await client.uploadFromDir(tmp)
    console.log(`Weiterleitung: ${legacy} → ${target}`)
  }
  if (appUrl) console.log(`URL: ${appUrl}`)
} catch (error) {
  console.error('Deployment fehlgeschlagen:', error.message ?? error)
  process.exitCode = 1
} finally {
  client.close()
}
