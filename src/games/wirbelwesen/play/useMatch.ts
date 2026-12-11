import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { playSound } from '../../../core/sound'
import { ABILITIES } from '../config/abilities'
import type { SoundName } from '../../../core/sound'
import type { OwlLevel } from '../config/balance'
import type { TrickLevel } from '../config/tricks'
import type { Team } from '../model/teams'
import type { OverReason, Side } from '../model/types'
import type { ArenaDriver, DriverEvent } from './driver'
import { MatchController } from './MatchController'
import { eventText, hintText } from './messages'
import type { Names } from './messages'

/** Eine Partie für React: Steuerer anlegen, starten/anhalten, bei jeder Änderung neu zeichnen. */
/** create = eigener Steuerer (Übungswiese: passive Eule, Übungs-Gegner) statt einer normalen Partie. */
export function useMatch(starter: Side, owl: OwlLevel, mode: TrickLevel, teams: readonly [Team, Team],
  create?: () => MatchController): MatchController {
  const [match] = useState(() => create?.() ?? new MatchController(starter, owl, mode, teams))
  useEffect(() => {
    // Im Hintergrund (Tab/App gewechselt) pausieren: die Eule wirft nicht heimlich, Kämpfe laufen nicht ungesehen ab.
    const sync = () => (document.hidden ? match.stop() : match.start())
    sync()
    document.addEventListener('visibilitychange', sync)
    // Nur lokal: in der Browser-Konsole mit window.wirbel ausprobieren/tunen (fehlt im Live-Build).
    if (import.meta.env.DEV) Object.assign(window, { wirbel: match })
    return () => {
      document.removeEventListener('visibilitychange', sync)
      match.stop()
    }
  }, [match])
  useSyncExternalStore(match.subscribe, match.getVersion)
  return match
}

function soundsFor(e: DriverEvent): SoundName[] {
  switch (e.type) {
    case 'grab': case 'flash': return ['tick']
    case 'throw': return e.start > 0 ? ['whoosh', 'blitz'] : ['whoosh']
    case 'slowmo': return ['ooh']
    case 'plopp': return [e.grade > 0 ? 'plopp2' : 'pop']
    case 'putBack': return ['popBack']
    case 'miss': case 'pushedOut': return ['place']
    case 'battle': return ['magic']
    case 'ability': return [ABILITIES[e.ability].sound]
    case 'count': return [e.side === 0 ? 'right' : 'place']
    case 'finaleDone': return ['magic']
    case 'turn': return e.left === 3 || e.left === 1 ? ['cuckoo'] : []
    case 'over': return e.reason.kind === 'gong' ? ['cuckoo'] : []
    case 'battleStep': return e.battle.step === 2 ? [e.battle.winner === 0 ? 'right' : 'place'] : []
    default: return []
  }
}

/** So oft pro Partie erklärt die Hinweis-Zeile die Ringe und den Drall (danach wissen es die Kinder). */
const HINTS = { grab: 2, ring: 2, turn: 1 }
/** so lange bleibt eine wichtige Zeile stehen, bevor der Bedienhinweis sie ablöst (ms, passt zur 2,4-s-Einblendung) */
const HINT_DELAY_MS = 2300

export interface Message {
  text: string
  /** zählt hoch – derselbe Text darf erneut erscheinen */
  n: number
}

/** Töne + Hinweis-Zeile zu jedem Ereignis; meldet das Spielende genau einmal. */
export function useMatchFeedback(match: ArenaDriver, names: Names, first: string,
  onOver: (winner: Side, reason: OverReason) => void): Message {
  const [message, setMessage] = useState<Message>({ text: first, n: 0 })
  const latest = useRef({ names, onOver })
  const hints = useRef({ grab: 0, ring: 0, turn: 0 })
  /** wann zuletzt eine Zeile kam (performance.now) */
  const said = useRef(-Infinity)
  useEffect(() => { latest.current = { names, onOver } })

  useEffect(() => match.on((e) => {
    soundsFor(e).forEach((name) => playSound(name))
    if (e.type === 'spinSet') playSound('surr', e.spin)
    let text = eventText(e, latest.current.names, match.state)
    if ((e.type === 'grab' || e.type === 'ring' || e.type === 'turn') && e.side === 0 && hints.current[e.type] < HINTS[e.type]) {
      const hint = hintText(e.type, hints.current[e.type]++)
      // Kam im selben Schritt schon eine wichtige Zeile (z. B. „Du holst die Platte!“), wartet der Bedienhinweis, bis sie gelesen ist.
      if (e.type === 'turn' && performance.now() - said.current < 50) {
        window.setTimeout(() => setMessage((m) => ({ text: hint, n: m.n + 1 })), HINT_DELAY_MS)
        text = null
      } else text = hint
    }
    if (text) {
      said.current = performance.now()
      setMessage((m) => ({ text, n: m.n + 1 }))
    }
    // Schlussgong: der Siegerbildschirm wartet, bis das Boccia-Finale ausgezählt ist
    if (e.type === 'over' && e.reason.kind !== 'gong') latest.current.onOver(e.winner, e.reason)
    if (e.type === 'finaleDone') latest.current.onOver(e.winner, e.reason)
  }), [match])

  return message
}
