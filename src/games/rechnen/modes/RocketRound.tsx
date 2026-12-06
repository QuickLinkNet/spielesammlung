import { useEffect, useRef } from 'react'
import type { PlayerResult } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import { toResults } from '../../sdk/winners'
import { findLevel } from '../model/levels'
import type { RocketConfig } from '../model/types'
import { useRocketGame } from '../model/useRocketGame'
import { RocketResult } from '../components/RocketResult'
import { RocketTrack } from '../components/RocketTrack'
import { TaskCard } from '../components/TaskCard'
import styles from './RocketRound.module.css'

interface Props {
  config: RocketConfig
  onFinish: (results: PlayerResult[]) => void
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
}

/** Eine Runde bis zum Mond. Das Ergebnis wird genau einmal gespeichert. */
export function RocketRound({ config, onFinish, onAgain, onSetup, onExit }: Props) {
  const game = useRocketGame(config)
  const users = config.players.map((p) => p.user)
  const level = findLevel(game.current.level)
  const reported = useRef(false)

  useEffect(() => {
    if (!game.finished || reported.current) return
    reported.current = true
    onFinish(toResults(users, game.scores))
  }, [game.finished, game.scores, users, onFinish])

  const track = (i: number) => (
    <RocketTrack player={users[i]} progress={game.progress[i]} goal={config.goal}
      active={users.length > 1 && game.current.user.id === users[i].id} />
  )

  return (
    <PageLayout width="full" header={
      <GameHud title="🚀 Rechen-Rakete" current={game.current.user} multi={users.length > 1}
        badge={{ icon: level.icon, label: level.label }} onBack={onSetup} />
    }>
      <div className={`${styles.arena} ${users.length > 1 ? styles.duo : ''}`}>
        {track(0)}
        <TaskCard player={game.current.user} level={level} task={game.task} phase={game.phase}
          picked={game.picked} onAnswer={game.answer} />
        {users.length > 1 && track(1)}
      </div>
      {game.finished && (
        <RocketResult players={users} scores={game.scores} mistakes={game.mistakes}>
          <Button size="lg" color="var(--color-success)" onClick={onAgain}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={onSetup}>Einstellungen</Button>
          <Button variant="soft" onClick={onExit}>Andere Spiele</Button>
        </RocketResult>
      )}
    </PageLayout>
  )
}
