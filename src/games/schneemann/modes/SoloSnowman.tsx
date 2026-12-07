import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import type { PlayerResult, User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import { GameHud } from '../../../components/organisms/GameHud'
import { GameResult } from '../../../components/organisms/GameResult'
import { PageLayout } from '../../../components/templates/PageLayout'
import { RoundStickers } from '../../../stickers/RoundStickers'
import { GuessBoard } from '../components/GuessBoard'
import { guess, hintLetter, mask, statusOf, WORDS_PER_GAME, wrongGuesses } from '../model/rules'
import type { WordRound } from '../model/rules'
import { findLevel, pickChoices } from '../model/words'
import type { SnowLevel } from '../model/words'

interface Props {
  me: User
  level: SnowLevel
  onFinish: (results: PlayerResult[], effort?: number) => void
  onAgain: () => void
  onSetup: () => void
  onExit: () => void
}

const newRound = (level: SnowLevel, avoid: string[]): WordRound => {
  const [w] = pickChoices(level, 1, Math.random, avoid)
  return { word: w.word, emoji: w.emoji, guessed: [] }
}

/** Allein gegen die Eule: sie denkt sich 3 Wörter aus, du rätst. */
export function SoloSnowman({ me, level, onFinish, onAgain, onSetup, onExit }: Props) {
  const [played, setPlayed] = useState<WordRound[]>([])
  const [round, setRound] = useState(() => newRound(level, []))
  const [finished, setFinished] = useState(false)
  const reported = useRef(false)
  const status = statusOf(round)
  const info = findLevel(level)

  const onLetter = useCallback((letter: string) => {
    setRound((r) => {
      const next = guess(r, letter)
      if (next !== r) playSound(next.word.includes(letter) ? 'right' : 'wrong')
      return next
    })
  }, [])

  // Wort fertig: kurz zeigen + vorlesen, dann das nächste (oder Ende).
  useEffect(() => {
    // finished-Sperre: setPlayed am Ende darf den Effekt nicht erneut zünden.
    if (status === 'raten' || finished) return
    speak(status === 'geschafft' ? `Super! ${round.word.toLowerCase()}` : `Oh, geschmolzen. Das Wort war ${round.word.toLowerCase()}`)
    const t = window.setTimeout(() => {
      const all = [...played, round]
      if (all.length >= WORDS_PER_GAME) {
        setPlayed(all)
        setFinished(true)
      } else {
        setPlayed(all)
        setRound(newRound(level, all.map((r) => r.word)))
      }
    }, 3200)
    return () => window.clearTimeout(t)
  }, [status, round, played, level, finished])

  const solved = played.filter((r) => statusOf(r) === 'geschafft').length
  const mistakes = played.reduce((n, r) => n + wrongGuesses(r.word, r.guessed).length, 0)
  useEffect(() => {
    if (!finished || reported.current) return
    reported.current = true
    onFinish([{ userId: me.id, score: solved, won: solved * 2 > WORDS_PER_GAME }], mistakes)
  }, [finished, solved, mistakes, me.id, onFinish])

  const slots = useMemo(() => mask(round.word, round.guessed), [round])
  const hint = () => {
    const h = hintLetter(round)
    if (h) onLetter(h)
  }
  const message = status === 'geschafft' ? '🎉 Geschafft!' : status === 'geschmolzen' ? '💧 Geschmolzen …'
    : `🦉 Die Eule hat sich ein Wort ausgedacht · Wort ${played.length + 1} von ${WORDS_PER_GAME}`

  return (
    <PageLayout width="full" header={
      <GameHud title="⛄ Schneemann-Raten" current={me} multi={false} badge={{ icon: info.icon, label: info.label }} onBack={onSetup} />
    }>
      <GuessBoard slots={slots} guessed={round.guessed} status={status} emoji={level === 'bild' || status !== 'raten' ? round.emoji : null}
        solution={round.word} canGuess={!finished} onLetter={onLetter} message={message} />
      {level === 'bild' && status === 'raten' && (
        <Button variant="soft" onClick={hint}>🦉 Tipp</Button>
      )}
      {finished && (
        <GameResult winners={[me]} title={solved === WORDS_PER_GAME ? 'Alle Wörter erraten!' : solved > 0 ? `${solved} von ${WORDS_PER_GAME} Wörtern erraten!` : 'Die Eule war diesmal schlauer!'}
          detail={played.map((r) => `${r.emoji} ${r.word}`).join('  ·  ')}
          extra={<RoundStickers gameId="schneemann" users={[me]} awards={[{ userId: me.id, perfect: solved === WORDS_PER_GAME, levelUp: false }]} />}>
          <Button size="lg" color="var(--color-success)" onClick={onAgain}>Nochmal 🔁</Button>
          <Button variant="soft" onClick={onSetup}>⚙️ Einstellungen</Button>
          <Button variant="soft" onClick={onExit}>🏠 Andere Spiele</Button>
        </GameResult>
      )}
    </PageLayout>
  )
}
