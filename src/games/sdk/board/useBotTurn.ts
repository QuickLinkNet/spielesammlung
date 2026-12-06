import { useEffect } from 'react'

/** Ist die Eule dran, "denkt" sie kurz nach und zieht dann – sichtbar für die Kinder. */
export function useBotTurn(active: boolean, move: () => void, delayMs = 750) {
  useEffect(() => {
    if (!active) return
    const t = window.setTimeout(move, delayMs)
    return () => window.clearTimeout(t)
  }, [active, move, delayMs])
}
