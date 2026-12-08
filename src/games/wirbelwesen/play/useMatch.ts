import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { playSound } from '../../../core/sound'
import type { SoundName } from '../../../core/sound'
import type { OwlLevel } from '../config/balance'
import type { MatchEvent, Side } from '../model/types'
import { MatchController } from './MatchController'
import { eventText } from './messages'
import type { Names } from './messages'

/** Eine Partie für React: Steuerer anlegen, starten/anhalten, bei jeder Änderung neu zeichnen. */
export function useMatch(starter: Side, owl: OwlLevel): MatchController {
  const [match] = useState(() => new MatchController(starter, owl))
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

function soundFor(e: MatchEvent): SoundName | null {
  switch (e.type) {
    case 'throw': return 'whoosh'
    case 'plopp': return 'pop'
    case 'miss': case 'pushedOut': return 'place'
    case 'battle': return 'magic'
    case 'battleStep': return e.battle.step === 2 ? (e.battle.winner === 0 ? 'right' : 'place') : null
    default: return null
  }
}

export interface Message {
  text: string
  /** zählt hoch – derselbe Text darf erneut erscheinen */
  n: number
}

/** Töne + Hinweis-Zeile zu jedem Ereignis; meldet das Spielende genau einmal. */
export function useMatchFeedback(match: MatchController, names: Names, first: string, onOver: (winner: Side) => void): Message {
  const [message, setMessage] = useState<Message>({ text: first, n: 0 })
  const latest = useRef({ names, onOver })
  useEffect(() => { latest.current = { names, onOver } })

  useEffect(() => match.on((e) => {
    const sound = soundFor(e)
    if (sound) playSound(sound)
    const text = eventText(e, latest.current.names)
    if (text) setMessage((m) => ({ text, n: m.n + 1 }))
    if (e.type === 'over') latest.current.onOver(e.winner)
  }), [match])

  return message
}
