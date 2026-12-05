import type { Player } from '../../core/types'
import './atoms.css'

export function Avatar({ player, size = 64 }: { player: Pick<Player, 'avatar' | 'color'>; size?: number }) {
  return (
    <span className="avatar" style={{ background: player.color, width: size, height: size, fontSize: size * 0.58 }}>
      {player.avatar}
    </span>
  )
}
