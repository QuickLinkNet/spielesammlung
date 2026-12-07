import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { HuntServerView } from './types'

const HOLD_MS = 2600

type LastShot = NonNullable<HuntServerView['last']>

/**
 * Nach jedem Suchversuch bleibt die Karte des Suchenden kurz stehen (Ergebnis ansehen, vorlesen),
 * erst dann wechselt die Anzeige zum nächsten – wie am Tisch.
 */
export function useShotHold(view: HuntServerView, onShot: (shot: LastShot) => void) {
  const [held, setHeld] = useState<LastShot | null>(null)
  const seen = useRef(view.moves)
  const latest = useRef({ view, onShot })
  useLayoutEffect(() => { latest.current = { view, onShot } })

  useEffect(() => {
    const shot = view.moves > seen.current ? latest.current.view.last : null
    seen.current = view.moves
    if (!shot) return
    const show = window.setTimeout(() => { setHeld(shot); latest.current.onShot(shot) }, 0)
    const hide = window.setTimeout(() => setHeld(null), HOLD_MS)
    return () => { window.clearTimeout(show); window.clearTimeout(hide); setHeld(null) }
  }, [view.moves])

  return held
}
