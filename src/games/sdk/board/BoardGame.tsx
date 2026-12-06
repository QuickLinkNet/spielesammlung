import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Button } from '../../../components/atoms/Button'
import { GameResult } from '../../../components/organisms/GameResult'
import { TopBar } from '../../../components/organisms/TopBar'
import { PageLayout } from '../../../components/templates/PageLayout'
import { RoundStickers } from '../../../stickers/RoundStickers'
import type { GameProps } from '../types'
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
  onDone: (winnerIds: number[]) => void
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
}

/** Gerüst für Brettspiele: Gegner wählen → Partie → Sieger + Sticker → Nochmal (anderer fängt an). */
export function BoardGame<O>({ gameId, title, setup, defaultOptions, renderOptions, renderRound, me, accounts, onFinish, onExit }: Props<O>) {
  const [seats, setSeats] = useState<Seat[] | null>(null)
  const [lastSeats, setLastSeats] = useState<Seat[] | null>(null)
  const [options, setOptions] = useState(defaultOptions)
  const [round, setRound] = useState(0)
  const [winnerIds, setWinnerIds] = useState<number[] | null>(null)
  const [showResult, setShowResult] = useState(false)

  // Kurz das Brett mit der Gewinnreihe zeigen, dann der Siegerbildschirm.
  useEffect(() => {
    if (winnerIds === null) return
    const t = window.setTimeout(() => setShowResult(true), 1200)
    return () => window.clearTimeout(t)
  }, [winnerIds])

  const onDone = useCallback((ids: number[]) => {
    setWinnerIds((prev) => prev ?? ids)
  }, [])

  // Ergebnis genau einmal speichern – nur echte Konten.
  useEffect(() => {
    if (!showResult || winnerIds === null || !seats) return
    const humans = seats.filter(isHuman)
    onFinish(humans.map((s) => ({ userId: s.user.id, score: winnerIds.includes(s.user.id) ? 1 : 0, won: winnerIds.includes(s.user.id) })))
  }, [showResult]) // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => { setWinnerIds(null); setShowResult(false); setRound((r) => r + 1) }

  if (!seats) {
    return (
      <PageLayout header={<TopBar title={title} back={onExit} />}>
        <BoardSetup {...setup} me={me} accounts={accounts} initial={lastSeats}
          onStart={(s) => { setLastSeats(s); setSeats(withDistinctColors(s)); next() }}>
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
        {renderRound({ seats, options, round, onDone, onBack: () => { setWinnerIds(null); setShowResult(false); setSeats(null) } })}
      </div>
      {showResult && (
        <GameResult winners={winners.length ? winners : humans} title={resultTitle}
          detail={botWon ? 'Nochmal? Diesmal schaffst du es! 💪' : 'Super gemacht!'}
          extra={<RoundStickers gameId={gameId} users={humans}
            awards={humans.map((u) => ({ userId: u.id, perfect: winners.length === 1 && winners[0].id === u.id, levelUp: false }))} />}>
          <Button size="lg" color="var(--color-success)" onClick={next}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={() => { setWinnerIds(null); setShowResult(false); setSeats(null) }}>Einstellungen</Button>
          <Button variant="soft" onClick={onExit}>Andere Spiele</Button>
        </GameResult>
      )}
    </>
  )
}
