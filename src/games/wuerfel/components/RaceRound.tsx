import { useCallback, useEffect, useMemo, useState } from 'react'
import { playSound } from '../../../core/sound'
import { GameHud } from '../../../components/organisms/GameHud'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { BoardRoundProps } from '../../sdk/board/BoardGame'
import { useBotTurn } from '../../sdk/board/useBotTurn'
import { STARS, applyMove, botChoice, movable, startPositions, targetOf } from '../model/race'
import type { Positions } from '../model/race'
import type { RaceOptions } from '../model/options'
import { Die } from './Die'
import { RaceBoard } from './RaceBoard'
import styles from './RaceRound.module.css'

type Phase = 'roll' | 'rolling' | 'choose' | 'moving' | 'done'
interface Hop { fig: number; from: number; to: number; step: number; roll: number }

/** Würfeln → Figur wählen → Feld für Feld hüpfen (mitzählen!) → rauswerfen, Stern = nochmal. */
export function RaceRound({ seats, options, round, onDone, onBack }: BoardRoundProps<RaceOptions>) {
  const users = useMemo(() => seats.map((s) => s.user), [seats])
  const [pos, setPos] = useState<Positions>(() => startPositions(seats.length, options.figures))
  const [turn, setTurn] = useState((round - 1 + seats.length) % seats.length)
  const [phase, setPhase] = useState<Phase>('roll')
  const [roll, setRoll] = useState<number | null>(null)
  const [hop, setHop] = useState<Hop | null>(null)
  const [note, setNote] = useState('Tippe auf den Würfel!')
  const seat = seats[turn]

  const startMove = useCallback((fig: number, r: number) => {
    const from = pos[turn][fig]
    setHop({ fig, from, to: targetOf(from, r), step: 0, roll: r })
    setPhase('moving')
  }, [pos, turn])

  const doRoll = useCallback(() => {
    if (phase !== 'roll') return
    setPhase('rolling')
    setNote('')
    window.setTimeout(() => {
      const r = 1 + Math.floor(Math.random() * 6)
      setRoll(r)
      const opts = movable(pos, turn)
      if (opts.length === 1) startMove(opts[0], r)
      else { setPhase('choose'); setNote(`${r} – welche Figur soll laufen?`) }
    }, 700)
  }, [phase, pos, turn, startMove])

  // Feld für Feld hüpfen, danach Zug auswerten.
  useEffect(() => {
    if (!hop) return
    const t = window.setTimeout(() => {
      if (hop.from + hop.step < hop.to) {
        playSound('pop')
        setHop({ ...hop, step: hop.step + 1 })
        return
      }
      const res = applyMove(pos, turn, hop.fig, hop.roll)
      setPos(res.pos)
      setHop(null)
      if (res.hits.length) playSound('wrong')
      if (res.won) { setPhase('done'); onDone([seat.user.id]); return }
      const hit = res.hits.length ? `Rausgeworfen: ${res.hits.map(([p]) => users[p].name).join(', ')}! ` : ''
      if (res.again) {
        if (!res.hits.length) playSound('right')
        setNote(`${hit}${STARS.includes(hop.to) ? '⭐ Stern' : '🎲 Sechs'} – nochmal würfeln!`)
      } else {
        const next = (turn + 1) % seats.length
        setTurn(next)
        setNote(`${hit}${users[next].name} ist dran.`)
      }
      setPhase('roll')
    }, hop.step === 0 ? 150 : 300)
    return () => window.clearTimeout(t)
  }, [hop, pos, turn, seats.length, seat.user.id, users, onDone])

  const bot = seat.bot
  useBotTurn(phase === 'roll' && bot !== null, doRoll, 900)
  useBotTurn(phase === 'choose' && bot !== null && roll !== null,
    useCallback(() => bot && roll && startMove(botChoice(pos, turn, roll, bot), roll), [bot, roll, pos, turn, startMove]), 900)

  // Während des Hüpfens steht die Figur auf dem Zwischenfeld.
  const shown = hop ? pos.map((figs, p) => figs.map((f, i) => (p === turn && i === hop.fig ? hop.from + hop.step : f))) : pos

  return (
    <PageLayout width="full" header={<GameHud title="🎲 Würfel-Wettlauf" current={seat.user} multi onBack={onBack}
      status={phase === 'done' ? `🏆 ${seat.user.name} gewinnt!` : undefined} />}>
      <div className={styles.wrap}>
        <div className={styles.controls}>
          <Die value={roll} rolling={phase === 'rolling'} disabled={phase !== 'roll' || bot !== null}
            color={seat.user.color} onRoll={doRoll} />
          <div className={styles.info}>
            {hop && hop.step > 0
              ? <span key={hop.step} className={styles.count}>{hop.step}</span>
              : <p className={styles.note} role="status">{note || '…'}</p>}
          </div>
        </div>
        <RaceBoard pos={shown} users={users} turn={turn} onChoose={(fig) => roll && startMove(fig, roll)}
          choosable={phase === 'choose' && bot === null ? movable(pos, turn) : []} />
      </div>
    </PageLayout>
  )
}
