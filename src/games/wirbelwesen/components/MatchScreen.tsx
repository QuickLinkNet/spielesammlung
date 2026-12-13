import { useCallback, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { useFeedback } from '../../../core/feedback/context'
import { playSound } from '../../../core/sound'
import type { User } from '../../../core/types'
import { SCORING } from '../config/balance'
import type { OwlLevel } from '../config/balance'
import type { TrickLevel } from '../config/tricks'
import type { Team } from '../model/teams'
import { finaleStanding } from '../model/finale'
import { throwsLeft } from '../model/match'
import { tipFor } from '../model/tips'
import type { OverReason, Side } from '../model/types'
import { overReasonText, startText } from '../play/messages'
import type { Names } from '../play/messages'
import type { MatchController } from '../play/MatchController'
import { useMatch, useMatchFeedback } from '../play/useMatch'
import type { Projector } from '../scene/ArenaScene'
import { ArenaView } from './ArenaView'
import { BattleOverlay } from './BattleOverlay'
import { CreatureTray } from './CreatureTray'
import { MatchHud } from './MatchHud'
import { SpinBadge } from './SpinBadge'
import { SpinWheel } from './SpinWheel'
import styles from './MatchScreen.module.css'

interface Props {
  me: User
  owl: User
  level: OwlLevel
  /** dein Modus: Zeitfenster der Tricks, Bahn-Punkte */
  mode: TrickLevel
  /** Teams [du, Eule], Platz 1 = Anführer */
  teams: readonly [Team, Team]
  starter: Side
  /** detail = Grund (z. B. „Schlussgong! 2:1 Platten“), null bei 3 Platten */
  onOver: (winner: Side, detail: string | null) => void
  onBack: () => void
  /** Übungswiese: eigener Steuerer, Trainer statt Hinweis-Zeile, Welt → Bildschirm für Hervorhebungen */
  create?: () => MatchController
  coach?: ReactNode
  projectorRef?: { current: Projector | null }
  /** Online: Zeile unten in der Arena, z. B. „🌀 Lena ist dran …“ */
  banner?: ReactNode
  /** erste Zeile statt „… fängt an!“ (online nach Neuladen) */
  intro?: string
  /** Zurück mitten in der Partie erst nachfragen („Wirklich aufhören?“) – gegen die Eule, wo Zurück die Partie beendet */
  confirmBack?: boolean
}

/** Eine Partie Wirbelwesen gegen die Eule (oder online, siehe online/OnlineMatchScreen): Kopfzeile, 3D-Arena, unten Drall-Rad + deine Wesen. */
export function MatchScreen({ me, owl, level, mode, teams, starter, onOver, onBack, create, coach, projectorRef, banner, intro, confirmBack = false }: Props) {
  const match = useMatch(starter, level, mode, teams, create)
  const s = match.state
  const names: Names = useMemo(() => ['Du', owl.name], [owl.name])
  const over = useCallback((winner: Side, reason: OverReason) => onOver(winner, overReasonText(reason)), [onOver])
  const message = useMatchFeedback(match, names, intro ?? startText(starter, names), over)
  const colors = useMemo((): [string, string] => [me.color, owl.color], [me.color, owl.color])
  const lastHit = useRef(0)
  const { confirm } = useFeedback()

  // Der Zurück-Pfeil sitzt oben links, wo Kinderfinger leicht hinkommen: mitten in der Partie erst nachfragen.
  const back = useCallback(async () => {
    if (!confirmBack || match.state.phase === 'over') return onBack()
    const ok = await confirm({ title: 'Wirklich aufhören? 🤔', message: 'Dann ist die Partie vorbei.', confirmLabel: 'Ja, aufhören', cancelLabel: 'Nein, weiter!', big: true })
    if (ok) onBack()
  }, [confirmBack, confirm, match, onBack])

  // Rempler-Ton höchstens alle 90 ms – sonst knattert es bei Kettenstößen.
  const hit = useCallback(() => {
    const now = performance.now()
    if (now - lastHit.current < 90) return
    lastHit.current = now
    playSound('tick')
  }, [])

  const myTurn = s.turn === 0 && s.phase === 'aim'
  return (
    <main className={styles.screen}>
      <MatchHud players={[me, owl]} score={s.score} goal={SCORING.platesToWin} turn={s.phase === 'over' ? null : s.turn}
        throwsLeft={[throwsLeft(s, 0), throwsLeft(s, 1)]} onBack={back} showGoal={match.hints}
        standing={s.rules.throwLimit && s.phase !== 'over' ? finaleStanding(s) : null} />
      <div className={styles.stage} data-tut="feld">
        <ArenaView driver={match} colors={colors} onHit={hit} projectorRef={projectorRef} />
        {!coach && <p key={message.n} className={styles.message} role="status">{message.text}</p>}
        {banner}
        {s.turn === 1 && s.phase === 'aim' && match.rivalSpin !== null && <SpinBadge name={owl.name} step={match.rivalSpin} />}
      </div>
      <footer className={styles.deck}>
        <SpinWheel step={s.spinSteps[0]} enabled={match.canSpin()} locked={match.aim !== null && !match.aim.byOwl}
          onStep={(k) => match.setSpin(k)} />
        <CreatureTray units={s.units[0]} selected={s.selected[0]} tip={myTurn && match.hints ? tipFor(s, 0) : null} myTurn={myTurn}
          onSelect={(slot) => match.select(slot)} />
      </footer>
      {s.battle && <BattleOverlay battle={s.battle} names={names} onTap={() => match.hurryBattle()} />}
      {coach}
    </main>
  )
}
