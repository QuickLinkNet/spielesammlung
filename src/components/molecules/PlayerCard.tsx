import type { User } from '../../core/types'
import { Avatar } from '../atoms/Avatar'
import './molecules.css'

interface Props {
  player: User
  stars?: number
  small?: boolean
  onClick: () => void
  delay?: number
}

export function PlayerCard({ player, stars, small = false, onClick, delay = 0 }: Props) {
  return (
    <button
      className={`player-card pop-in ${small ? 'player-card--small' : ''}`}
      style={{ ['--pc' as string]: player.color, animationDelay: `${delay}s` }}
      onClick={onClick}
    >
      <Avatar player={player} size={small ? 52 : 120} />
      <span className="player-card__name">{player.name}</span>
      {stars !== undefined && <span className="player-card__stars">⭐ {stars}</span>}
    </button>
  )
}
