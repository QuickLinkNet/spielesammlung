import { useCallback, useMemo, useRef } from 'react'
import { playSound } from '../../../core/sound'
import type { User } from '../../../core/types'
import { SCORING } from '../config/balance'
import type { OwlLevel } from '../config/balance'
import type { TrickLevel } from '../config/tricks'
import { tipFor } from '../model/tips'
import type { Side } from '../model/types'
import { startText } from '../play/messages'
import type { Names } from '../play/messages'
import { useMatch, useMatchFeedback } from '../play/useMatch'
import { ArenaView } from './ArenaView'
import { BattleOverlay } from './BattleOverlay'
import { CreatureTray } from './CreatureTray'
import { MatchHud } from './MatchHud'
import { SpinGauge } from './SpinGauge'
import styles from './MatchScreen.module.css'

interface Props {
  me: User
  owl: User
  level: OwlLevel
  /** dein Modus: Zeitfenster der Tricks, Pendel-Tempo, Bahn-Punkte */
  mode: TrickLevel
  starter: Side
  onOver: (winner: Side) => void
  onBack: () => void
}

/** Eine Partie Wirbelwesen gegen die Eule: Kopfzeile, 3D-Arena mit Drall-Zeiger, deine Wesen unten. */
export function MatchScreen({ me, owl, level, mode, starter, onOver, onBack }: Props) {
  const match = useMatch(starter, level, mode)
  const s = match.state
  const names: Names = useMemo(() => ['Du', owl.name], [owl.name])
  const message = useMatchFeedback(match, names, startText(starter, names), onOver)
  const colors = useMemo((): [string, string] => [me.color, owl.color], [me.color, owl.color])
  const lastHit = useRef(0)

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
      <MatchHud players={[me, owl]} score={s.score} goal={SCORING.platesToWin} turn={s.phase === 'over' ? null : s.turn} onBack={onBack} />
      <div className={styles.stage}>
        <ArenaView driver={match} colors={colors} onHit={hit} />
        <p key={message.n} className={styles.message} role="status">{message.text}</p>
        <SpinGauge driver={match} active={match.canAim()} />
      </div>
      <CreatureTray units={s.units[0]} selected={s.selected[0]} tip={myTurn ? tipFor(s, 0) : null} myTurn={myTurn}
        onSelect={(slot) => match.select(slot)} />
      {s.battle && <BattleOverlay battle={s.battle} names={names} />}
    </main>
  )
}
