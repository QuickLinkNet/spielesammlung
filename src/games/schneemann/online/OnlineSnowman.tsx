import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import type { User } from '../../../core/types'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import type { Room } from '../../../core/api/rooms'
import { useAuth } from '../../../core/auth/context'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import { useRoomState } from '../../sdk/online/useRoomState'
import { WaitingRoom } from '../../sdk/online/WaitingRoom'
import { GuessBoard } from '../components/GuessBoard'
import { WordChoice } from '../components/WordChoice'
import { pickChoices } from '../model/words'
import type { SnowLevel, Word } from '../model/words'
import { SnowResult } from './SnowResult'
import styles from '../components/Snow.module.css'

export interface SnowServerView {
  phase: 'choose' | 'guess' | 'reveal' | 'done'
  round: number
  rounds: number
  chooserId: number
  level: SnowLevel
  guessed: string[]
  slots: (string | null)[]
  word: string | null
  emoji: string | null
  wrong: number
  scores: Record<string, number>
  lastResult: 'geschafft' | 'geschmolzen' | null
  finished: boolean
}

interface Props {
  code: string
  me: User
  accounts: User[]
  onLeave: () => void
  onExit: () => void
}

/** Online: reihum denkt sich einer ein Wort aus, die anderen raten – jeder am eigenen Gerät. */
export function OnlineSnowman({ code, me, accounts, onLeave, onExit }: Props) {
  const { room, error, apply } = useRoomState<SnowServerView>(code)
  const { reloadStats } = useAuth()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [shuffle, setShuffle] = useState(0)
  const g = room?.game ?? null

  const finished = room?.status === 'finished'
  useEffect(() => { if (finished) void reloadStats() }, [finished, reloadStats])

  const run = useCallback(async (fn: () => Promise<Room<SnowServerView>>) => {
    setBusy(true)
    setActionError(null)
    try { apply(await fn()) } catch (e) { setActionError(errorMessage(e)) } finally { setBusy(false) }
  }, [apply])

  // Wort-Auswahl je Runde (neu bei "Andere Wörter")
  const choices = useMemo(() => (g ? pickChoices(g.level, 6, Math.random) : []), [g?.round, g?.level, shuffle]) // eslint-disable-line react-hooks/exhaustive-deps

  // Ton + Vorlesen, wenn sich etwas tut
  const lastGuess = g?.guessed.at(-1)
  const prevGuessed = useRef(0)
  useEffect(() => {
    if (!g) return
    if (g.guessed.length > prevGuessed.current && lastGuess) playSound(g.slots.includes(lastGuess) ? 'right' : 'wrong')
    prevGuessed.current = g.guessed.length
  }, [g, lastGuess])
  useEffect(() => {
    if (g?.phase === 'reveal' && g.word) speak(g.lastResult === 'geschafft' ? `Geschafft! ${g.word.toLowerCase()}` : `Geschmolzen! Das Wort war ${g.word.toLowerCase()}`)
  }, [g?.phase, g?.word, g?.lastResult]) // eslint-disable-line react-hooks/exhaustive-deps

  const guess = useCallback((letter: string) => void run(() => roomsApi.act<SnowServerView>(code, { type: 'guess', letter })), [run, code])
  const choose = (w: Word) => void run(() => roomsApi.act<SnowServerView>(code, { type: 'choose', word: w.word, emoji: w.emoji }))
  const leave = (then: () => void) => void roomsApi.leave(code).catch(() => undefined).finally(then)

  if (!room) return <PageLayout center>{error ? <p role="alert">{error}</p> : <Spinner label="Verbinde …" />}</PageLayout>
  const players = room.playerIds.map((id) => accounts.find((a) => a.id === id)).filter((u): u is User => !!u)
  const isHost = room.hostId === me.id
  const hostName = accounts.find((a) => a.id === room.hostId)?.name ?? 'der Gastgeber'
  const nameOf = (id: number) => (id === me.id ? 'Du' : players.find((p) => p.id === id)?.name ?? '?')

  if (room.status === 'closed') {
    return <PageLayout center><h1>Das Spiel wurde beendet 🚪</h1><Button onClick={onLeave}>Zurück</Button></PageLayout>
  }
  if (room.status === 'waiting' || !g) {
    return (
      <WaitingRoom heading={`⛄ Schneemann-Raten · ${room.label}`} players={players} maxSeats={4} isHost={isHost} hostName={hostName}
        busy={busy} error={actionError ?? error} onStart={() => void run(() => roomsApi.start<SnowServerView>(code))}
        onBack={onLeave} onLeave={() => leave(onLeave)} />
    )
  }

  const chooser = players.find((p) => p.id === g.chooserId) ?? me
  const iChoose = g.chooserId === me.id
  const who = <b style={{ color: chooser.color }}>{chooser.name}</b>
  const turn = g.phase === 'choose' ? (iChoose ? <>Du bist dran ✨</> : <>{who} denkt sich ein Wort aus</>)
    : g.phase === 'guess' ? (iChoose ? <>Die anderen raten dein Wort</> : <>Du rätst das Wort von {who}</>)
      : g.lastResult === 'geschafft' ? <>🎉 Wort erraten!</> : <>💧 Geschmolzen</>
  const header = <GameHud title="⛄ Schneemann-Raten" current={chooser} multi status={turn} badge={{ icon: '🔁', label: `Wort ${Math.min(g.round + 1, g.rounds)}/${g.rounds}` }} onBack={onLeave} />

  if (g.phase === 'choose') {
    return (
      <PageLayout width="full" header={header}>
        {iChoose ? <WordChoice key={g.round} choices={choices} busy={busy} onShuffle={() => setShuffle((n) => n + 1)} onPick={choose} />
          : <div className={styles.watch}><span style={{ fontSize: '4rem' }} aria-hidden>🤫</span><h2>{chooser.name} denkt sich ein Wort aus …</h2></div>}
        {actionError && <p role="alert">{actionError}</p>}
      </PageLayout>
    )
  }

  const status = g.phase === 'guess' ? 'raten' : g.lastResult ?? 'raten'
  const message = g.phase === 'done' || finished ? '🏁 Alle Wörter gespielt!' : g.phase === 'reveal' ? (g.lastResult === 'geschafft' ? '🎉 Geschafft!' : `💧 Geschmolzen – Punkt für ${nameOf(g.chooserId)}`)
    : iChoose ? '🤫 Nicht verraten – nur zuschauen!' : '👆 Tipp einen Buchstaben an'

  return (
    <PageLayout width="full" header={header}>
      <GuessBoard slots={g.slots} guessed={g.guessed} status={status} emoji={g.emoji} solution={g.word}
        canGuess={!iChoose && !busy} onLetter={guess} message={message}
        footer={iChoose && g.phase === 'guess' ? <p className={styles.secret}>Dein geheimes Wort: <b>{g.emoji} {g.word}</b></p> : undefined} />
      {actionError && <p role="alert">{actionError}</p>}
      {finished && (
        <SnowResult players={players} scores={g.scores} me={me} isHost={isHost} hostName={hostName} busy={busy}
          onAgain={() => void run(() => roomsApi.start<SnowServerView>(code))}
          onLeave={() => leave(onLeave)} onExit={() => leave(onExit)} />
      )}
    </PageLayout>
  )
}
