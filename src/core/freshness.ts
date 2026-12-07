/**
 * Lange offen gelassene App (Tablet über Nacht, Wochen im Hintergrund) wird mit der Zeit zäh:
 * Browser drosseln, alte Version läuft weiter, Verbindungen hängen. Wer nach langer Pause
 * zurückkommt, bekommt deshalb eine frisch geladene App – wie nach einem Neustart.
 * Online-Spiele laufen auf dem Server weiter ("Weiterspielen" in der Lobby).
 */
const STALE_AFTER_MS = 2 * 60 * 60 * 1000

export function initFreshness(): void {
  let hiddenSince: number | null = document.hidden ? Date.now() : null
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenSince = Date.now()
      return
    }
    if (hiddenSince !== null && Date.now() - hiddenSince > STALE_AFTER_MS) window.location.reload()
    hiddenSince = null
  })
  // Tablet aus dem Standby (Seite aus dem Zurück-Speicher wiederhergestellt): ebenfalls frisch laden.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) window.location.reload()
  })
}
