import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../../../../core/types'
import { MatchScreen } from '../../components/MatchScreen'
import { MatchController } from '../../play/MatchController'
import type { Projector } from '../../scene/ArenaScene'
import { COACH_USER } from '../coach'
import { clearMine, placeDummies, practiceTeams } from '../setup'
import type { Setup, StepContext, TutorialEvent } from '../types'
import type { Arena } from './useTargetRect'

interface Props {
  me: User
  setup: Extract<Setup, { scene: 'arena' }>
  onEvent: (e: TutorialEvent, ctx: StepContext) => void
  /** Szene steht: Partie + Welt→Bildschirm für Hervorhebungen */
  onArena: (arena: Arena) => void
  onBack: () => void
  /** Trainer-Blase + Hervorhebung (ersetzt die Hinweis-Zeile) */
  coach: ReactNode
}

/**
 * Übungs-Arena: echte Partie im Modus Leicht, die Eule bleibt passiv (ihr Zug kommt sofort zurück; Lektion „Erobern“: sie wirft daneben),
 * ohne Wurf-Zähler, Erobern nur, wenn die Lektion es will (setup.erobern),
 * Übungs-Gegner stehen auf ihren Platten – und stehen wieder da, wenn sie weggeschubst wurden.
 * Vor jedem eigenen Zug ist das Feld frei (deine Kugeln wieder in der Hand).
 */
export function PracticeArena({ me, setup, onEvent, onArena, onBack, coach }: Props) {
  const teams = useMemo(() => practiceTeams(setup), [setup])
  const [match] = useState(() => {
    const conquer = setup.erobern ?? false
    const m = new MatchController(0, 'leicht', 'leicht', teams, undefined,
      { passive: true, misses: conquer, rules: { conquer, throwLimit: false }, hints: setup.hilfen ?? false })
    placeDummies(m.state, setup.gegner)
    return m
  })
  const projector = useRef<Projector | null>(null)
  const latest = useRef(onEvent)
  useEffect(() => { latest.current = onEvent })

  useEffect(() => match.on((e) => {
    if (e.type === 'turn' && e.side === 0) {
      clearMine(match.state)
      placeDummies(match.state, setup.gegner)
    }
    latest.current(e, { state: match.state, team: null })
  }), [match, setup])
  useEffect(() => { onArena({ projector, state: match.state }) }, [match, onArena])

  return (
    <MatchScreen me={me} owl={COACH_USER} level="leicht" mode="leicht" teams={teams} starter={0}
      create={() => match} projectorRef={projector} coach={coach} onOver={() => undefined} onBack={onBack} />
  )
}
