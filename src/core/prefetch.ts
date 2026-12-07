type Task = () => Promise<unknown>
type NetInfo = { saveData?: boolean; effectiveType?: string }

/**
 * Im Leerlauf nacheinander vorladen – nie während das Kind gerade tippt (requestIdleCallback),
 * nicht im Datensparmodus, nicht offline. Gibt eine Stopp-Funktion zurück.
 */
export function prefetchInIdle(tasks: Task[], startDelayMs = 3000): () => void {
  const net = (navigator as Navigator & { connection?: NetInfo }).connection
  if (net?.saveData || /(^|-)2g$/.test(net?.effectiveType ?? '')) return () => undefined
  let stopped = false
  const idle = () => new Promise<void>((resolve) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => resolve(), { timeout: 5000 })
    else setTimeout(resolve, 500) // Safari ohne requestIdleCallback
  })
  const run = async () => {
    for (const task of tasks) {
      if (stopped || !navigator.onLine) return
      await idle()
      if (stopped) return
      await task().catch(() => undefined) // Vorladen ist nur Bonus – Fehler sind egal
    }
  }
  const timer = window.setTimeout(() => void run(), startDelayMs)
  return () => { stopped = true; window.clearTimeout(timer) }
}
