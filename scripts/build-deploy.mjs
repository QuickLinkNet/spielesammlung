// Baut das komplette Paket in deploy/: Frontend (dist) + PHP-API (api/).
// deploy/ kann per "npm run deploy" (FTP) hochgeladen oder einfach auf einen Webspace kopiert werden.
import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const root = process.cwd()
const deployDir = join(root, 'deploy')

console.log('== 1/4 PHP-Syntaxcheck ==')
const phpFiles = []
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory() && entry.name !== 'storage') walk(p)
    else if (entry.name.endsWith('.php')) phpFiles.push(p)
  }
}
walk(join(root, 'api'))
for (const f of phpFiles) execSync(`php -l "${f}"`, { stdio: 'pipe' })
console.log(`${phpFiles.length} PHP-Dateien ok`)

console.log('== 2/4 API-Tests ==')
execSync('php api/tests/run.php', { stdio: 'inherit' })
execSync('npm run test:games', { stdio: 'inherit' })

console.log('== 3/4 Frontend-Build (Typecheck + Lint + Vite) ==')
execSync('npm run lint', { stdio: 'inherit' })
execSync('npm run build', { stdio: 'inherit' })

console.log('== 4/4 deploy/ zusammenstellen ==')
rmSync(deployDir, { recursive: true, force: true })
mkdirSync(deployDir, { recursive: true })
cpSync(join(root, 'dist'), deployDir, { recursive: true })
cpSync(join(root, 'api'), join(deployDir, 'api'), {
  recursive: true,
  // Lokale Datenbank, Logs und Tests niemals mitnehmen – nur die Schutz-.htaccess im storage-Ordner.
  filter: (src) => {
    const rel = relative(join(root, 'api'), src).split(sep).join('/')
    if (rel === 'tests' || rel.startsWith('tests/') || rel === '.env.example') return false
    return !rel.startsWith('storage/') || rel === 'storage/.htaccess'
  },
})

if (!existsSync(join(deployDir, 'api', 'config', 'accounts.json'))) {
  console.warn('\nHinweis: api/config/accounts.json fehlt – auf dem Server werden dann keine Erst-Konten angelegt.')
}
console.log('\nFertig: deploy/ enthält Frontend + API.')
