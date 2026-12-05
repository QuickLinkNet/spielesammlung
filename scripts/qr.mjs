// Erzeugt qr-code.png (zum Ausdrucken / Scannen mit den Tablets).
import QRCode from 'qrcode'
import { existsSync } from 'node:fs'

if (existsSync('.env.deploy')) process.loadEnvFile('.env.deploy')
const url = process.argv[2] ?? process.env.PUBLIC_APP_URL ?? 'https://www.red-it.org/apps/Spiele/'
await QRCode.toFile('qr-code.png', url, { width: 800, margin: 2, color: { dark: '#2b2250' } })
console.log(`qr-code.png erstellt für ${url}`)
