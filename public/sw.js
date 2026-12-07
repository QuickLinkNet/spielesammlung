/* Spielewelt Service Worker: App startet schnell und auch bei schwachem WLAN.
 * - Seite (index.html): erst Netz, sonst gespeicherte Version → Updates kommen sofort an
 * - Dateien unter assets/ (Dateiname mit Hash): einmal laden, dann aus dem Speicher
 * - api/: nie speichern (Konten, Ergebnisse, Sticker sind immer live)
 * Alle Pfade relativ zum Scope → läuft unter /apps/spiele/ und später auf einer Subdomain.
 */
const CACHE = 'spielewelt-v3'
/** Höchstens so viele Build-Dateien behalten – jede neue Version bringt neue Dateinamen mit. */
const MAX_ASSETS = 120
/** Nur echte Build-Dateien speichern – nie eine HTML-Ersatzseite (manche Server liefern sie statt 404 mit Status 200). */
const isAsset = (res) => res.ok && !(res.headers.get('content-type') || '').includes('text/html')
const SHELL = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './icons/icon-192.png', './icons/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  const scope = new URL(self.registration.scope)
  const path = url.pathname.slice(scope.pathname.length)
  if (path.startsWith('api/')) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res })
        .catch(() => caches.match('./index.html')),
    )
    return
  }

  if (path.startsWith('assets/')) {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (isAsset(res)) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).then(trimAssets) }
      return res
    })))
    return
  }

  // Icons, Manifest …: gespeicherte Version sofort, im Hintergrund auffrischen.
  event.respondWith(caches.match(req).then((hit) => {
    const fresh = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
      return res
    }).catch(() => hit)
    return hit || fresh
  }))
})

/** Älteste Build-Dateien löschen (Cache-Einträge liegen in Einfüge-Reihenfolge vor). */
function trimAssets() {
  return caches.open(CACHE).then((c) => c.keys().then((keys) => {
    const assets = keys.filter((k) => new URL(k.url).pathname.includes('/assets/'))
    return Promise.all(assets.slice(0, Math.max(0, assets.length - MAX_ASSETS)).map((k) => c.delete(k)))
  })).catch(() => undefined)
}
