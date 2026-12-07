import type { User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { GameResult } from '../../../components/organisms/GameResult'
import { RoundStickers } from '../../../stickers/RoundStickers'

interface Props {
  players: User[]
  scores: Record<string, number>
  me: User
  isHost: boolean
  hostName: string
  busy: boolean
  onAgain: () => void
  onLeave: () => void
  onExit: () => void
}

/** Ende online: wer die meisten Punkte hat, gewinnt. Sticker gibt jedes Gerät nur seinem Konto. */
export function SnowResult({ players, scores, me, isHost, hostName, busy, onAgain, onLeave, onExit }: Props) {
  const best = Math.max(...players.map((p) => scores[String(p.id)] ?? 0))
  const winners = players.filter((p) => (scores[String(p.id)] ?? 0) === best)
  const title = winners.length > 1 ? 'Unentschieden – stark geraten!' : `${winners[0]?.name ?? ''} gewinnt!`
  return (
    <GameResult winners={winners} title={title}
      detail={players.map((p) => `${p.name}: ${scores[String(p.id)] ?? 0}`).join(' · ')}
      extra={<RoundStickers gameId="schneemann" users={[me]}
        awards={[{ userId: me.id, perfect: winners.length === 1 && winners[0].id === me.id, levelUp: false }]} />}>
      {isHost ? (
        <Button size="lg" color="var(--color-success)" disabled={busy} onClick={onAgain}>Nochmal 🔁</Button>
      ) : (
        <p>Wenn {hostName} nochmal startet, geht es hier weiter.</p>
      )}
      <Button variant="soft" onClick={onLeave}>Spiel verlassen</Button>
      <Button variant="soft" onClick={onExit}>🏠 Andere Spiele</Button>
    </GameResult>
  )
}
