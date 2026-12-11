import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../../../../core/types'
import { MatchScreen } from '../../components/MatchScreen'
import { OWL } from '../../config/balance'
import { newMatch } from '../../model/match'
import { MatchController } from '../../play/MatchController'
import type { Projector } from '../../scene/ArenaScene'
import { COACH_USER } from '../coach'
import { clearMine, placeDummies, practiceRules, practiceTeams, preparePractice } from '../setup'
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

/** Nach verlorenem Boccia-Finale: so lange stehen lassen, dann alles neu aufstellen (ms) */
const RETRY_MS = 1800

/**
 * Übungs-Arena: echte Partie im Modus Leicht, die Eule bleibt passiv (ihr Zug kommt sofort zurück),
 * ohne Wurf-Zähler – außer in der Lektion „Boccia-Finale“ (setup.finale: du hast 1 Wurf, dann Gong und Auszählen;
 * verloren → nach einer Pause steht alles wieder da). Übungs-Gegner stehen auf ihren Platten – und stehen wieder da,
 * wenn sie weggeschubst wurden. Vor jedem eigenen Zug ist das Feld frei (deine Kugeln wieder in der Hand).
 */
export function PracticeArena({ me, setup, onEvent, onArena, onBack, coach }: Props) {
  const teams = useMemo(() => practiceTeams(setup), [setup])
  const [match] = useState(() => {
    const m = new MatchController(0, 'leicht', 'leicht', teams, undefined,
      { passive: true, rules: practiceRules(setup), hints: setup.hilfen ?? false })
    preparePractice(m.state, setup)
    return m
  })
  const projector = useRef<Projector | null>(null)
  const latest = useRef(onEvent)
  useEffect(() => { latest.current = onEvent })

  useEffect(() => {
    let retry: number | undefined
    const off = match.on((e) => {
      if (e.type === 'turn' && e.side === 0) {
        clearMine(match.state)
        placeDummies(match.state, setup.gegner)
      }
      if (e.type === 'finaleDone' && e.winner !== 0) {
        retry = window.setTimeout(() => {
          const next = newMatch(0, ['leicht', OWL.leicht.mode], teams, practiceRules(setup))
          preparePractice(next, setup)
          match.reset(next)
        }, RETRY_MS)
      }
      latest.current(e, { state: match.state, team: null })
    })
    return () => { off(); window.clearTimeout(retry) }
  }, [match, setup, teams])
  useEffect(() => { onArena({ projector, state: match.state }) }, [match, onArena])

  return (
    <MatchScreen me={me} owl={COACH_USER} level="leicht" mode="leicht" teams={teams} starter={0}
      create={() => match} projectorRef={projector} coach={coach} onOver={() => undefined} onBack={onBack} />
  )
}
