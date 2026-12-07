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
import type { ZooTask } from '../model/tasks'
import type { ZooConfig, ZooPlayer } from '../model/types'
import { ZooPen } from '../components/ZooPen'
import { ZooTaskCard } from '../components/ZooTaskCard'
import styles from './ZooRound.module.css'

interface Props extends RoundControls {
  config: ZooConfig
}

const nextTask = (p: ZooPlayer, previous: ZooTask | null) => makeTask(p.level, previous)

/** Eine Runde, bis ein Zoo voll ist. Wortbauen zählt immer als geschafft, Fehlgriffe nur als Fehler. */
export function ZooRound({ config, ...controls }: Props) {
  const game = useTurnRound({ players: config.players, goal: config.goal, makeTask: nextTask })
  const duel = useDuel()
  const { task, resolve } = game
  const users = config.players.map((p) => p.user)
  const level = findLevel(game.current.level)
  const changes = useRoundEnd(users, game, controls)

  const answer = useCallback((letter: string) => {
    if (task.kind === 'choice') resolve(letter === task.answer, letter)
  }, [task, resolve])
  const built = useCallback(() => resolve(true), [resolve])

  const winners = winnersOf(users, game.scores)
  const title = users.length === 1 ? `Dein Zoo ist voll, ${users[0].name}!`
    : winners.length > 1 ? 'Beide Zoos sind voll – super!' : `${winners[0].name} hat den vollen Zoo!`
  const detail = users.length > 1 ? users.map((u) => `${u.name}: ${game.scores[u.id]} Tiere`).join(' · ')
    : game.mistakes === 0 ? 'Kein einziger Fehler – wow!' : `${game.scores[users[0].id]} Tiere, ${game.mistakes}× daneben.`

  return (
    <PageLayout width="full" header={
      <GameHud title="🔤 Buchstaben-Zoo" current={game.current.user} multi={users.length > 1}
        badge={{ icon: level.icon, label: level.label }} onBack={controls.onSetup} />
    }>
      <div className={styles.arena}>
        <div className={styles.pens}>
          {users.map((u, i) => (
            <ZooPen key={u.id} player={u} goal={config.goal} active={users.length > 1 && game.current.user.id === u.id}
              animals={game.solved[i].map((t) => t.word.emoji)} />
          ))}
        </div>
        <ZooTaskCard player={game.current.user} level={level} task={task} phase={game.phase}
          picked={typeof game.picked === 'string' ? game.picked : null}
          onAnswer={answer} onSlip={game.slip} onBuilt={built} />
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
