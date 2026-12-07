import { Button } from '../../../components/atoms/Button'
import { useDuel } from '../../../core/duel/context'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { RoundControls } from '../../sdk/LevelGame'
import { LevelChanges } from '../../sdk/LevelChanges'
import { useRoundEnd } from '../../sdk/useRoundEnd'
import { StickerGifts } from '../../../stickers/StickerGifts'
import { LEVELS, findLevel } from '../model/levels'
import type { RocketConfig } from '../model/types'
import { useRocketGame } from '../model/useRocketGame'
import { RocketResult } from '../components/RocketResult'
import { RocketTrack } from '../components/RocketTrack'
import { TaskCard } from '../components/TaskCard'
import styles from './RocketRound.module.css'

interface Props extends RoundControls {
  config: RocketConfig
}

/** Eine Runde bis zum Mond. Das Ergebnis wird genau einmal gespeichert. */
export function RocketRound({ config, ...controls }: Props) {
  const game = useRocketGame(config)
  const duel = useDuel()
  const users = config.players.map((p) => p.user)
  const level = findLevel(game.current.level)
  const changes = useRoundEnd(users, game, controls)

  const track = (i: number) => (
    <RocketTrack player={users[i]} progress={game.progress[i]} goal={config.goal}
      active={users.length > 1 && game.current.user.id === users[i].id} />
  )

  return (
    <PageLayout width="full" header={
      <GameHud title="🚀 Rechen-Rakete" current={game.current.user} multi={users.length > 1}
        badge={{ icon: level.icon, label: level.label }} onBack={controls.onSetup} />
    }>
      <div className={`${styles.arena} ${users.length > 1 ? styles.duo : ''}`}>
        {track(0)}
        <TaskCard player={game.current.user} level={level} task={game.task} phase={game.phase}
          picked={game.picked} onAnswer={game.answer} />
        {users.length > 1 && track(1)}
      </div>
      {game.finished && !duel && (
        <RocketResult players={users} scores={game.scores} mistakes={game.mistakes}
          extra={<>
            <LevelChanges changes={changes} users={users} levels={LEVELS} />
            <StickerGifts gifts={controls.gifts} users={users} />
          </>}>
          <Button size="lg" color="var(--color-success)" onClick={controls.onAgain}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={controls.onSetup}>⚙️ Einstellungen</Button>
          <Button variant="soft" onClick={controls.onExit}>🏠 Andere Spiele</Button>
        </RocketResult>
      )}
    </PageLayout>
  )
}
