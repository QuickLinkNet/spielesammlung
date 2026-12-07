import type { User } from '../../../core/types'
import { WaitingRoom as SharedWaitingRoom } from '../../sdk/online/WaitingRoom'
import type { MemoryRoom } from './useRoom'

interface Props {
  room: MemoryRoom
  players: User[]
  isHost: boolean
  hostName: string
  busy: boolean
  error: string | null
  onStart: () => void
  onBack: () => void
  onLeave: () => void
}

/** Memory-Warteraum = gemeinsamer Warteraum mit Karten-Überschrift. */
export function WaitingRoom({ room, ...rest }: Props) {
  return <SharedWaitingRoom heading={`${room.deckLabel} · ${room.pairs * 2} Karten`} maxSeats={4} {...rest} />
}
