import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import { useFeedback } from '../../../core/feedback/context'
import { Button } from '../../../components/atoms/Button'
import { GameResult } from '../../../components/organisms/GameResult'
import { TopBar } from '../../../components/organisms/TopBar'
import { PageLayout } from '../../../components/templates/PageLayout'
import { RoundStickers } from '../../../stickers/RoundStickers'
import type { GameProps } from '../types'
import { GameLobby } from '../GameLobby'
import type { LobbyAction } from '../GameLobby'
import { useLastConfig } from '../lastConfig'
import { BoardSetup } from './BoardSetup'
import type { BoardSetupOptions } from './BoardSetup'
import { isHuman, withDistinctColors } from './seats'
import type { Seat } from './seats'

export interface BoardRoundProps<O> {
  seats: Seat[]
  options: O
  /** Zählt hoch – z. B. wer anfängt wechselt jede Runde */
  round: number
  /** Spielende: IDs der Gewinner (leer = unentschieden) */
  /** detail = optionaler Satz für den Siegerbildschirm, z. B. warum die Runde endete */
  onDone: (winnerIds: number[], detail?: string) => void
  onBack: () => void
}

interface Props<O> extends GameProps {
  gameId: string
  title: string
  setup: BoardSetupOptions
  defaultOptions: O
  /** Spiel-eigene Einstellungen unter "Gegen wen?" */
  renderOptions?: (options: O, set: (o: O) => void) => ReactNode
  renderRound: (props: BoardRoundProps<O>) => ReactNode
  /** Für "Wie letztes Mal", z. B. "2 Figuren" */
  describeOptions?: (options: O) => string
  /** Geschwister am selben Gerät anbieten? Standard: nur ohne Online-Modus. Neue Spiele: false (jeder am eigenen Gerät). */
  localHumans?: boolean
  /** Spiel-eigene Zusatz-Knöpfe in der Lobby (z. B. Üben) – dann gibt es die Lobby immer */
  lobbyExtras?: LobbyAction[]
  /** Online, jeder am eigenen Gerät. Mit Online gibt es am Gerät nur noch die Eule als Gegner. */
  online?: {
    renderRoom: (code: string, nav: { onLeave: () => void; onExit: () => void }) => ReactNode
    /** Plätze im Raum (Standard 2) */
    maxSeats?: number
    /** Einstellungen, mit denen ein neuer Raum eröffnet wird (z. B. Figuren) */
    roomOptions?: (options: O) => Record<string, unknown>
  }
}

/** Gerüst für Brettspiele: Gegner wählen → Partie → Sieger + Sticker → Nochmal (anderer fängt an). */
export function BoardGame<O>({ gameId, title, setup, defaultOptions, renderOptions, renderRound, describeOptions, localHumans, lobbyExtras, online, me, accounts, onFinish, onExit }: Props<O>) {
  const { toast } = useFeedback()
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [seats, setSeats] = useState<Seat[] | null>(null)
  const [saved, setLast] = useLastConfig<{ seats: Seat[]; options: O }>(gameId, me, accounts)
  // Ohne Geschwister am Gerät nie eine solche Runde starten (auch nicht aus "Wie letztes Mal").
  const allowLocal = localHumans ?? !online
  const last = saved && (allowLocal || saved.seats.slice(1).every((s) => s.bot)) ? saved : null
  const [options, setOptions] = useState<O>(last?.options ?? defaultOptions)
  const [inSetup, setInSetup] = useState(false)
  const [round, setRound] = useState(0)
  const [winnerIds, setWinnerIds] = useState<number[] | null>(null)
  const [doneDetail, setDoneDetail] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)

  // Kurz das Brett mit der Gewinnreihe zeigen, dann der Siegerbildschirm.
  useEffect(() => {
    if (winnerIds === null) return
    const t = window.setTimeout(() => setShowResult(true), 1800)
    return () => window.clearTimeout(t)
  }, [winnerIds])

  const onDone = useCallback((ids: number[], detail?: string) => {
    setWinnerIds((prev) => prev ?? ids)
    setDoneDetail((prev) => prev ?? detail ?? null)
  }, [])

  // Ergebnis genau einmal speichern – nur echte Konten.
  useEffect(() => {
    if (!showResult || winnerIds === null || !seats) return
    const humans = seats.filter(isHuman)
    onFinish(humans.map((s) => ({ userId: s.user.id, score: winnerIds.includes(s.user.id) ? 1 : 0, won: winnerIds.includes(s.user.id) })))
  }, [showResult]) // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => { setWinnerIds(null); setDoneDetail(null); setShowResult(false); setRound((r) => r + 1) }

  const begin = (s: Seat[], o: O) => { setLast({ seats: s, options: o }); setOptions(o); setSeats(withDistinctColors(s)); next() }
  const toSetup = () => { setWinnerIds(null); setDoneDetail(null); setShowResult(false); setSeats(null); setInSetup(true) }

  const openRoom = async () => {
    try { setRoomCode((await roomsApi.create(gameId, online?.roomOptions?.(options) ?? {})).code) } catch (e) { toast(errorMessage(e), 'error') }
  }
  if (roomCode && online) return <>{online.renderRoom(roomCode, { onLeave: () => setRoomCode(null), onExit })}</>

  // Ohne "Wie letztes Mal" und ohne Online hätte die Lobby nur einen Knopf – dann direkt zu den Einstellungen.
  if (!seats && !inSetup && (last || online || lobbyExtras?.length)) {
    const rivals = last?.seats.slice(1).map((s) => s.user.name).join(', ')
    return (
      <GameLobby gameId={gameId} me={me} accounts={accounts} onExit={onExit} onNew={() => setInSetup(true)}
        extras={lobbyExtras} newLabel={allowLocal ? undefined : 'Gegen die Eule'} newHint={allowLocal ? undefined : 'Leicht oder schlau – du entscheidest'}
        quick={last ? {
          label: [last.seats.length > 2 ? `mit ${rivals}` : `gegen ${rivals}`, describeOptions?.(last.options)].filter(Boolean).join(' · '),
          onStart: () => begin(last.seats, last.options),
        } : null}
        online={online ? {
          maxSeats: online.maxSeats ?? 2, roomLabel: (r) => r.label || 'zu zweit', onJoined: setRoomCode, onNewOnline: () => void openRoom(),
        } : undefined} />
    )
  }

  if (!seats) {
    return (
      <PageLayout header={<TopBar title={title} back={last || online || lobbyExtras?.length ? () => setInSetup(false) : onExit} />}>
        <BoardSetup {...setup} me={me} accounts={accounts} initial={last?.seats ?? null} localHumans={allowLocal} onStart={(s) => begin(s, options)}>
          {renderOptions?.(options, setOptions)}
        </BoardSetup>
      </PageLayout>
    )
  }

  const winners = seats.filter((s) => winnerIds?.includes(s.user.id)).map((s) => s.user)
  const humans = seats.filter(isHuman).map((s) => s.user)
  const botWon = winners.length === 1 && winners[0].id < 0
  const resultTitle = winners.length === 0 ? 'Unentschieden – stark gespielt!'
    : botWon ? `Die ${winners[0].name} gewinnt diesmal!` : `${winners.map((w) => w.name).join(' & ')} gewinnt!`

  return (
    <>
      <div key={round} style={{ display: 'contents' }}>
        {renderRound({ seats, options, round, onDone, onBack: toSetup })}
      </div>
      {showResult && (
        <GameResult winners={winners.length ? winners : humans} title={resultTitle}
          detail={[doneDetail, botWon ? 'Nochmal? Diesmal schaffst du es! 💪' : 'Super gemacht!'].filter(Boolean).join(' · ')}
          extra={<RoundStickers gameId={gameId} users={humans}
            awards={humans.map((u) => ({ userId: u.id, perfect: winners.length === 1 && winners[0].id === u.id, levelUp: false }))} />}>
          <Button size="lg" color="var(--color-success)" onClick={next}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={toSetup}>⚙️ Einstellungen</Button>
          <Button variant="soft" onClick={onExit}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </>
  )
}
