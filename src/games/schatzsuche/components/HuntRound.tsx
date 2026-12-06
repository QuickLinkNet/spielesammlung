import { useCallback, useEffect, useState } from 'react'
import { playSound } from '../../../core/sound'
import { speak } from '../../../core/speech'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { BoardRoundProps } from '../../sdk/board/BoardGame'
import { useBotTurn } from '../../sdk/board/useBotTurn'
import { TREASURES, botShot, coord, found, randomTreasures, shoot } from '../model/map'
import type { Shot } from '../model/map'
import { HideStep } from './HideStep'
import { TreasureMap } from './TreasureMap'
import styles from './Hunt.module.css'

/** Erst verstecken, dann abwechselnd auf der Karte des anderen suchen. Wer zuerst alle findet, gewinnt. */
export function HuntRound({ seats, round, onDone, onBack }: BoardRoundProps<null>) {
  const humans = seats.filter((s) => s.bot === null).length
  const [treasures, setTreasures] = useState<(number[] | null)[]>(() => seats.map((s) => (s.bot ? randomTreasures() : null)))
  const [shots, setShots] = useState<Shot[][]>(() => seats.map(() => []))
  const [turn, setTurn] = useState((round + 1) % 2)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const hiding = treasures.findIndex((t) => t === null)
  const seat = seats[turn]
  const other = 1 - turn
  const over = shots.some((s) => found(s) >= TREASURES)

  const fire = useCallback((cell: number) => {
    const targets = treasures[other]
    if (busy || over || !targets || shots[turn].some((s) => s.cell === cell)) return
    const shot = shoot(targets, cell)
    const mine = [...shots[turn], shot]
    setShots((all) => all.map((s, i) => (i === turn ? mine : s)))
    const text = shot.hit ? `${coord(cell)}: Schatz gefunden!`
      : shot.near ? `${coord(cell)}: Wasser – ${shot.near} ${shot.near === 1 ? 'Schatz' : 'Schätze'} in der Nähe.` : `${coord(cell)}: nur Wasser.`
    setNote(`${shot.hit ? '💰' : shot.near ? '📡' : '🌊'} ${seat.user.name} – ${text}`)
    speak(text.replace(':', ','))
    playSound(shot.hit ? 'right' : 'pop')
    if (found(mine) >= TREASURES) { onDone([seat.user.id]); return }
    setBusy(true)
  }, [treasures, other, busy, over, shots, turn, seat.user.id, seat.user.name, onDone])

  // Ergebnis kurz stehen lassen, dann ist der andere dran.
  useEffect(() => {
    if (!busy) return
    const t = window.setTimeout(() => { setBusy(false); setNote(''); setTurn(other) }, 2600)
    return () => window.clearTimeout(t)
  }, [busy, other])

  const bot = seat.bot
  useBotTurn(hiding < 0 && !busy && !over && bot !== null,
    useCallback(() => bot && fire(botShot(shots[turn], bot)), [bot, fire, shots, turn]), 1000)

  const header = <GameHud title="🏴‍☠️ Schatzsuche" current={hiding >= 0 ? seats[hiding].user : seat.user} multi onBack={onBack}
    status={over ? `🏆 ${seat.user.name} gewinnt!` : undefined} />

  if (hiding >= 0) {
    return (
      <PageLayout width="full" header={header}>
        <HideStep key={hiding} user={seats[hiding].user} cover={humans > 1}
          onDone={(t) => setTreasures((all) => all.map((x, i) => (i === hiding ? t : x)))} />
      </PageLayout>
    )
  }

  const last = shots[turn].at(-1)?.cell ?? null
  return (
    <PageLayout width="full" header={header}>
      <div className={styles.wrap}>
        <div className={styles.scores}>
          {seats.map((s, i) => (
            <span key={s.user.id} className={`${styles.score} ${i === turn ? styles.active : ''}`}>
              {s.user.avatar} {s.user.name}: {found(shots[i])}/{TREASURES} 💰
            </span>
          ))}
        </div>
        <p className={styles.note} role="status">
          <span className={styles.avatar} style={{ background: seat.user.color }} aria-hidden>{seat.user.avatar}</span>
          <span>{note || (bot
            ? <><b>{seat.user.name}</b> sucht deine Schätze …</>
            : <>Suche die Schätze von <b>{seats[other].user.name}</b>! Tippe ein Feld.</>)}</span>
        </p>
        <TreasureMap highlight={busy ? last : null}
          render={(cell) => {
            const s = shots[turn].find((x) => x.cell === cell)
            // Sucht die Eule, sieht man die eigenen Verstecke blass – so ist klar, wo sie gerade sucht.
            if (!s) return bot && treasures[other]?.includes(cell) ? <span className={styles.mine}>💰</span> : null
            return s.hit ? '💰' : s.near ? <span>{s.near}<span className={styles.near}>📡</span></span> : '🌊'
          }}
          canTap={(cell) => !busy && !over && bot === null && !shots[turn].some((s) => s.cell === cell)}
          onTap={fire} />
        <p className={styles.legend}>🌊 nichts · 2📡 = 2 Schätze direkt daneben · 💰 gefunden</p>
      </div>
    </PageLayout>
  )
}
