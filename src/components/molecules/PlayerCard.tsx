import type { Player } from '../../core/types'
import { Avatar } from '../atoms/Avatar'
import './molecules.css'

interface Props {
  player: Player
  stars: number
  onClick: () => void
  delay?: number
}

export function PlayerCard({ player, stars, onClick, delay = 0 }: Props) {
  return (
    <button
      className="player-card pop-in"
      style={{ ['--pc' as string]: player.color, animationDelay: `${delay}s` }}
      onClick={onClick}
    >
      <Avatar player={player} size={120} />
      <span className="player-card__name">{player.name}</span>
      <span className="player-card__stars">⭐ {stars}</span>
    </button>
  )
}
