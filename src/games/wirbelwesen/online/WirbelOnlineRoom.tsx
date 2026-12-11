import { useEffect, useState } from 'react'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { User } from '../../../core/types'
import { RoundStickers } from '../../../stickers/RoundStickers'
import { useLastConfig } from '../../sdk/lastConfig'
import { useOnlineRoom } from '../../sdk/online/useOnlineRoom'
import { WaitingRoom } from '../../sdk/online/WaitingRoom'
import type { TrickLevel } from '../config/tricks'
import { TeamReveal } from '../components/team/TeamReveal'
import pickerStyles from '../components/team/TeamPicker.module.css'
import { turnReason } from '../model/snapshot'
import type { Side } from '../model/types'
import { overReasonText } from '../play/messages'
import { OnlineDraft } from './OnlineDraft'
import { OnlineMatchScreen } from './OnlineMatchScreen'
import { GAME_ID, TITLE } from './types'
import type { WirbelView } from './types'

interface Props {
  code: string
  me: User
  accounts: User[]
  onLeave: () => void
  onExit: () => void
}

/** So lange bleibt die Arena nach dem letzten Wurf stehen, bevor der Siegerbildschirm kommt (ms) */
const RESULT_DELAY = 1800

/**
 * Wirbelwesen online zu zweit – jeder am eigenen Gerät: Warteraum → Draft im Wechsel → Teams enthüllt → Arena → Sieger.
 * Nach Neuladen geht es mit dem Stand vom Server weiter (Draft-Picks bzw. letzter Endstand).
 */
export function WirbelOnlineRoom({ code, me, accounts, onLeave, onExit }: Props) {
  const r = useOnlineRoom<WirbelView>(code, me, accounts, 0)
  const { room, players } = r
  const g = room?.game ?? null
  const [saved] = useLastConfig<{ options: { mode?: TrickLevel } | null }>(GAME_ID, me, accounts)
  const mode: TrickLevel = saved?.options?.mode === 'normal' ? 'normal' : 'leicht'
  const seat = (g ? Math.max(0, g.order.indexOf(me.id)) : 0) as Side

  if (!room) return <PageLayout center>{r.error ? <p role="alert">{r.error}</p> : <Spinner label="Verbinde …" />}</PageLayout>
  if (room.status === 'closed') {
    return <PageLayout center><h1>Das Spiel wurde beendet 🚪</h1><Button onClick={onLeave}>Zurück</Button></PageLayout>
  }
  if (room.status === 'waiting' || !g) {
    return (
      <WaitingRoom heading={`${TITLE} · zu zweit`} players={players} maxSeats={2} isHost={r.isHost} hostName={r.hostName}
        busy={r.busy} error={r.actionError ?? r.error} onStart={r.start} onBack={onLeave} onLeave={() => r.leave(onLeave)} />
    )
  }

  const rival = players.find((p) => p.id !== me.id) ?? me
  const meColored = players.find((p) => p.id === me.id) ?? me
  if (g.phase === 'draft') {
    return <OnlineDraft view={g} seat={seat} me={me} rival={rival} mode={mode} busy={r.busy}
      pick={(id) => r.act({ type: 'pick', id, mode })} onBack={onLeave} />
  }
  return <Round r={r} g={g} seat={seat} me={me} meColored={meColored} rival={rival}
    code={code} onLeave={onLeave} onExit={onExit} />
}

interface RoundProps {
  r: ReturnType<typeof useOnlineRoom<WirbelView>>
  g: WirbelView
  seat: Side
  me: User
  meColored: User
  rival: User
  code: string
  onLeave: () => void
  onExit: () => void
}

/** Eine Partie nach dem Draft: Teams enthüllt → Arena → Siegerbildschirm. „Nochmal“ beginnt mit neuem Draft (Round wird neu angelegt). */
function Round({ r, g, seat, me, meColored, rival, code, onLeave, onExit }: RoundProps) {
  const players = r.players
  const [revealed, setRevealed] = useState(false)
  // Schon beim Betreten vorbei (Neuladen nach Spielende)? Dann gleich das Ergebnis mit Grund vom Server.
  const [joinedFinished] = useState(g.finished)
  const [played, setPlayed] = useState<string | null | undefined>(undefined)
  const detail = played !== undefined ? played
    : joinedFinished ? (g.reason ? overReasonText(turnReason(g.reason, seat === 1)) : null) : undefined
  const [showResult, setShowResult] = useState(false)
  const finished = r.room?.status === 'finished'

  useEffect(() => {
    if (detail === undefined || !finished) return
    const t = window.setTimeout(() => setShowResult(true), joinedFinished ? 0 : RESULT_DELAY)
    return () => window.clearTimeout(t)
  }, [detail, finished, joinedFinished])

  if (!revealed && g.last === null) {
    return (
      <main className={pickerStyles.screen}>
        <div className={`${pickerStyles.body} ${pickerStyles.single}`}>
          <TeamReveal mine={g.picks[seat]} owlTeam={g.picks[1 - seat]} owlName={rival.name} clever={false}
            thinking={false} shown={3} done onGo={() => setRevealed(true)} />
        </div>
      </main>
    )
  }

  const winner = players.find((p) => p.id === g.winnerId) ?? null
  return (
    <>
      <OnlineMatchScreen code={code} view={g} seat={seat} me={meColored} rival={rival} apply={r.apply}
        onOver={(d) => setPlayed(d)} onBack={onLeave} />
      {showResult && finished && (
        <GameResult winners={winner ? [winner] : players} title={winner ? `${winner.id === me.id ? 'Du gewinnst' : `${winner.name} gewinnt`}!` : 'Unentschieden!'}
          detail={[detail, winner && winner.id !== me.id ? 'Nochmal? Diesmal schaffst du es! 💪' : 'Super gemacht!'].filter(Boolean).join(' · ')}
          extra={<RoundStickers gameId={GAME_ID} users={[me]} awards={[{ userId: me.id, perfect: winner?.id === me.id, levelUp: false }]} />}>
          {r.isHost ? (
            <Button size="lg" color="var(--color-success)" disabled={r.busy} onClick={r.start}>Nochmal 🔁</Button>
          ) : <p>Wenn {r.hostName} nochmal startet, geht es hier weiter.</p>}
          <Button variant="soft" onClick={() => r.leave(onLeave)}>Spiel verlassen</Button>
          <Button variant="soft" onClick={() => r.leave(onExit)}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </>
  )
}
