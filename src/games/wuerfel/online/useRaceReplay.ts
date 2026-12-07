import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { playSound } from '../../../core/sound'
import type { Hop } from './replay'
import type { RaceMove, RaceServerView } from './types'

const ROLL_MS = 700
const STEP_MS = 300

/**
 * Spielt neue Würfe und Züge vom Server nach: Würfel rollt, dann hüpft die Figur Feld für Feld (mitzählen!).
 * Kommt mitten drin schon der nächste Zug, springt die Anzeige zur Wahrheit vom Server.
 */
export function useRaceReplay(view: RaceServerView, onLanded: (move: RaceMove) => void) {
  const [rolling, setRolling] = useState(false)
  const [hop, setHop] = useState<Hop | null>(null)
  const seen = useRef({ rolls: view.rolls, moves: view.moves })
  const latest = useRef({ view, onLanded })
  useLayoutEffect(() => { latest.current = { view, onLanded } })

  useEffect(() => {
    const prev = seen.current
    const rolled = view.rolls > prev.rolls
    const move = view.moves > prev.moves ? latest.current.view.last : null
    seen.current = { rolls: view.rolls, moves: view.moves }
    if (!rolled && !move) return
    const timers: number[] = []
    let t = 0
    const at = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)) }
    at(0, () => { setRolling(rolled); setHop(move ? { move, step: 0 } : null) })
    if (rolled) at((t += ROLL_MS), () => setRolling(false))
    if (move) {
      for (let step = 1; step <= move.to - move.from; step++) {
        at((t += STEP_MS), () => { playSound('pop'); setHop({ move, step }) })
      }
      at((t += STEP_MS), () => { setHop(null); latest.current.onLanded(move) })
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      setRolling(false)
      setHop(null)
    }
  }, [view.rolls, view.moves])

  return { rolling, hop }
}
