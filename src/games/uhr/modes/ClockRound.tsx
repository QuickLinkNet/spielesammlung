import { Button } from '../../../components/atoms/Button'
import { useDuel } from '../../../core/duel/context'
import { GameHud } from '../../../components/organisms/GameHud'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import { StickerGifts } from '../../../stickers/StickerGifts'
import type { RoundControls } from '../../sdk/LevelGame'
import { LevelChanges } from '../../sdk/LevelChanges'
import { useRoundEnd } from '../../sdk/useRoundEnd'
import { ClockTaskCard } from '../components/ClockTaskCard'
import { CuckooTrack } from '../components/CuckooTrack'
import { LEVELS, findLevel } from '../model/levels'
import { useClockGame } from '../model/useClockGame'
import type { ClockConfig } from '../model/useClockGame'
import styles from './ClockRound.module.css'

interface Props extends RoundControls {
  config: ClockConfig
}

/** Eine Runde Uhr-Profi bis das Kuckucks-Gewicht oben ist. Ergebnis wird genau einmal gespeichert. */
export function ClockRound({ config, ...controls }: Props) {
  const game = useClockGame(config)
  const duel = useDuel()
  const users = config.players.map((p) => p.user)
  const me = users[0]
  const level = findLevel(game.current.level)
  const changes = useRoundEnd(users, game, controls)
  const score = game.scores[me.id] ?? 0

  return (
    <PageLayout width="full" header={
      <GameHud title="🕰️ Uhr-Profi" current={game.current.user} multi={false}
        badge={{ icon: level.icon, label: level.label }} onBack={controls.onSetup} />
    }>
      <div className={styles.arena}>
        <CuckooTrack player={me} progress={game.progress[0]} goal={config.goal} />
        <ClockTaskCard key={game.taskNo} player={game.current.user} level={level} task={game.task}
          phase={game.phase} picked={game.picked} onAnswer={game.answer} />
      </div>
      {game.finished && !duel && (
        <GameResult winners={[me]} title={`Du bist ein Uhr-Profi, ${me.name}! 🕰️`}
          detail={game.mistakes === 0 ? 'Alles richtig – wow!' : `${score} richtig, ${game.mistakes}× daneben.`}
          extra={<>
            <LevelChanges changes={changes} users={users} levels={LEVELS} />
            <StickerGifts gifts={controls.gifts} users={users} />
          </>}>
          <Button size="lg" color="var(--color-success)" onClick={controls.onAgain}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={controls.onSetup}>⚙️ Einstellungen</Button>
          <Button variant="soft" onClick={controls.onExit}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </PageLayout>
  )
}
