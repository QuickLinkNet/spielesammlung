/**
 * Nach einem Deploy sind die alten Build-Dateien weg (deploy.mjs räumt assets/ auf).
 * Ein Tablet, auf dem die App noch offen war, will dann ein Spiel nachladen, das es so nicht mehr gibt.
 * Statt "Hoppla" holen wir einmal die frische Seite – höchstens einmal pro Minute (keine Endlosschleife).
 */
const KEY = 'spielewelt.chunkReload'
const GUARD_MS = 60_000

export function reloadForNewVersion(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < GUARD_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    // Privater Modus ohne sessionStorage: trotzdem einmal versuchen.
  }
  window.location.reload()
  return true
}

/** Nachladen mit Rettung: schlägt es fehl, wird die Seite einmal frisch geladen (Spinner bleibt so lange). */
export function importFresh<T>(loader: () => Promise<T>): Promise<T> {
  return loader().catch((error: unknown) => {
    if (reloadForNewVersion()) return new Promise<T>(() => undefined)
    throw error
  })
}

/** Vite meldet fehlgeschlagene Vorab-Ladungen (CSS/JS eines Spiels) als eigenes Ereignis. */
export function initChunkRecovery(): void {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForNewVersion()) event.preventDefault()
  })
}
