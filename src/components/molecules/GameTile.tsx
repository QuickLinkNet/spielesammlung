import type { CSSProperties } from 'react'
import type { GameDefinition } from '../../games/sdk/types'
import styles from './GameTile.module.css'

interface Props {
  game: GameDefinition
  onClick: () => void
  delay?: number
}

export function GameTile({ game, onClick, delay = 0 }: Props) {
  const ready = game.status === 'ready'
  const players = game.maxPlayers > 1 ? `👫 1–${game.maxPlayers}` : '🙂 1'
  return (
    <button
      type="button"
      className={`${styles.tile} ${ready ? '' : styles.soon}`}
      style={{ '--gt': game.color, animationDelay: `${delay}s` } as CSSProperties}
      onClick={onClick}
      disabled={!ready}
    >
      <span className={styles.emoji} aria-hidden>{game.emoji}</span>
      <span className={styles.title}>{game.title}</span>
      {ready && game.preview && <span className={styles.preview}>🚧 Testversion</span>}
      <span className={styles.desc}>{ready ? game.description : 'Kommt bald!'}</span>
      <span className={styles.meta}>{players}{game.online ? ' · 📱📱' : ''} · ab {game.minAge}</span>
    </button>
  )
}
