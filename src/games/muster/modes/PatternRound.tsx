import { useCallback } from 'react'
import { useDuel } from '../../../core/duel/context'
import { Button } from '../../../components/atoms/Button'
import { GameHud } from '../../../components/organisms/GameHud'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { RoundControls } from '../../sdk/LevelGame'
import { useTurnRound } from '../../sdk/useTurnRound'
import { LevelChanges } from '../../sdk/LevelChanges'
import { useRoundEnd } from '../../sdk/useRoundEnd'
import { StickerGifts } from '../../../stickers/StickerGifts'
import { winnersOf } from '../../sdk/winners'
import { LEVELS, findLevel } from '../model/levels'
import { makeTask } from '../model/tasks'
import type { Item, PatternTask } from '../model/tasks'
import type { PatternConfig, PatternPlayer } from '../model/types'
import { Necklace } from '../components/Necklace'
import { PatternCard } from '../components/PatternCard'
import styles from './PatternRound.module.css'

interface Props extends RoundControls {
  config: PatternConfig
}

const nextTask = (p: PatternPlayer, previous: PatternTask | null) => makeTask(p.level, previous)

/** Eine Runde, bis eine Kette fertig ist. */
export function PatternRound({ config, ...controls }: Props) {
  // Muster brauchen nach einem Fehler etwas länger, damit man die Erklärung sieht.
  const game = useTurnRound({ players: config.players, goal: config.goal, makeTask: nextTask, showWrongMs: 3400 })
  const duel = useDuel()
  const { task, resolve } = game
  const users = config.players.map((p) => p.user)
  const level = findLevel(game.current.level)
  const changes = useRoundEnd(users, game, controls)

  const answer = useCallback((value: Item) => resolve(value === task.answer, value), [task, resolve])

  const winners = winnersOf(users, game.scores)
  const title = users.length === 1 ? `Deine Kette ist fertig, ${users[0].name}!`
    : winners.length > 1 ? 'Beide Ketten sind fertig – super!' : `${winners[0].name} ist Muster-Meister!`
  const detail = users.length > 1 ? users.map((u) => `${u.name}: ${game.scores[u.id]} Perlen`).join(' · ')
    : game.mistakes === 0 ? 'Jedes Muster erkannt – wow!' : `${game.scores[users[0].id]} Perlen, ${game.mistakes}× daneben.`

  return (
    <PageLayout width="full" header={
      <GameHud title="🧩 Muster-Meister" current={game.current.user} multi={users.length > 1}
        badge={{ icon: level.icon, label: level.label }} onBack={controls.onSetup} />
    }>
      <div className={styles.arena}>
        <div className={styles.necklaces}>
          {users.map((u, i) => (
            <Necklace key={u.id} player={u} goal={config.goal} active={users.length > 1 && game.current.user.id === u.id}
              beads={game.solved[i].map((t) => t.answer)} />
          ))}
        </div>
        <PatternCard player={game.current.user} level={level} task={task} phase={game.phase}
          picked={game.picked} onAnswer={answer} />
      </div>
      {game.finished && !duel && (
        <GameResult winners={winners} title={title} detail={detail}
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
