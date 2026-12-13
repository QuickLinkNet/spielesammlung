import { useCallback, useEffect, useState } from 'react'
import type { LevelConfig } from '../../sdk/LevelSetup'
import type { LevelId } from './levels'
import { flightTime, keeperIdleX, keeperSkill, resolveShot, seededRandom } from './shot'
import type { Corner, Shot, ShotResult } from './shot'

export type ShootoutConfig = LevelConfig<LevelId>

export type Phase =
  | { kind: 'aim' }
  | { kind: 'fly'; shot: Shot; result: ShotResult; from: number; start: number; ms: number }
  | { kind: 'show'; shot: Shot; result: ShotResult }

const SHOW_MS = 1500

/** Jedes Bild ein neuer Zeitstempel – für Torwart und Ball. */
function useFrameClock(): number {
  const [now, setNow] = useState(() => performance.now())
  useEffect(() => {
    let id = 0
    const tick = (t: number) => { setNow(t); id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])
  return now
}

/** Eine Runde Torschuss: n Schüsse, Torwart, Zielscheibe, Ergebnis für useRoundEnd. */
export function useShootout(config: ShootoutConfig) {
  const me = config.players[0]
  const shots = config.goal
  const now = useFrameClock()
  const [rand] = useState(() => seededRandom(Date.now()))
  const [results, setResults] = useState<ShotResult[]>([])
  const [phase, setPhase] = useState<Phase>({ kind: 'aim' })
  const [bonusCorner, setBonusCorner] = useState<Corner | null>(null)
  const [t0, setT0] = useState(now)

  const goals = results.filter((r) => r.outcome === 'tor').length
  const bonus = results.filter((r) => r.bonus).length
  const skill = keeperSkill(me.level, goals)
  const idleX = keeperIdleX((now - t0) / 1000, skill)
  const finished = results.length >= shots && phase.kind === 'aim'

  const shoot = useCallback((shot: Shot) => {
    if (phase.kind !== 'aim' || results.length >= shots) return
    const result = resolveShot(shot, idleX, skill, rand, bonusCorner)
    const ms = flightTime(shot.power) * 1000
    setPhase({ kind: 'fly', shot, result, from: idleX, start: performance.now(), ms })
  }, [phase.kind, results.length, shots, idleX, skill, rand, bonusCorner])

  // Ball angekommen → Ergebnis zeigen → nächster Schuss
  useEffect(() => {
    if (phase.kind === 'aim') return
    const wait = phase.kind === 'fly' ? phase.ms : SHOW_MS
    const id = setTimeout(() => {
      if (phase.kind === 'fly') {
        setResults((r) => [...r, phase.result])
        setPhase({ kind: 'show', shot: phase.shot, result: phase.result })
        return
      }
      // Der Torwart läuft von dort weiter, wo er gelandet ist.
      const back = Math.asin(Math.max(-1, Math.min(1, phase.result.keeperX / skill.sway))) / 1.3
      setT0(performance.now() - back * 1000)
      // Ab und zu leuchtet eine Zielscheibe (nicht zweimal hintereinander)
      setBonusCorner((c) => (c === null && rand() < 0.4 ? (rand() < 0.5 ? -1 : 1) : null))
      setPhase({ kind: 'aim' })
    }, wait)
    return () => clearTimeout(id)
  }, [phase, rand, skill.sway])

  const flight = phase.kind === 'fly' ? Math.min(1, (now - phase.start) / phase.ms) : 1
  let keeperX = idleX
  if (phase.kind === 'fly') keeperX = phase.from + (phase.result.keeperX - phase.from) * Math.min(1, flight * 1.4)
  else if (phase.kind === 'show') keeperX = phase.result.keeperX

  return {
    phase, flight, keeperX, bonusCorner, results, shots, goals, bonus, finished,
    shoot,
    // für useRoundEnd: Punkte = Tore + Extra-Sterne; Stufe nach Toren
    scores: { [me.user.id]: goals + bonus } as Record<number, number>,
    progress: [goals],
    mistakesBy: [results.length - goals],
  }
}
