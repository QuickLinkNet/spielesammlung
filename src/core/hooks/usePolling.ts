import { useEffect, useRef } from 'react'

/**
 * Ruft `task` wiederholt auf (erst nach Ende des vorherigen Aufrufs).
 * Im Hintergrund-Tab langsamer, damit Tablets Akku sparen.
 */
export function usePolling(task: () => Promise<void>, intervalMs: number, enabled = true): void {
  const taskRef = useRef(task)
  useEffect(() => {
    taskRef.current = task
  }, [task])

  useEffect(() => {
    if (!enabled) return
    let alive = true
    let timer: number | undefined
    const tick = async () => {
      try {
        await taskRef.current()
      } catch {
        // Fehler meldet die Aufgabe selbst; Polling läuft weiter.
      }
      if (alive) timer = window.setTimeout(tick, document.hidden ? Math.max(intervalMs * 4, 3000) : intervalMs)
    }
    void tick()
    const wake = () => {
      if (!document.hidden && alive) {
        window.clearTimeout(timer)
        void tick()
      }
    }
    document.addEventListener('visibilitychange', wake)
    return () => {
      alive = false
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [intervalMs, enabled])
}
