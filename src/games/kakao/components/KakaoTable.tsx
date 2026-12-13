import type { User } from '../../../core/types'
import { Button } from '../../../components/atoms/Button'
import type { Card, Ingredient } from '../config/deck'
import type { KakaoEvent } from '../model/rules'
import { KakaoCard } from './KakaoCard'
import { Kettle } from './Kettle'
import { noteText } from './useKakaoFx'
import styles from './Kakao.module.css'

export interface TableView {
  kettles: Ingredient[][]
  bowl: Card[]
  stackCount: number
  /** Sitz am Zug (null = vorbei) */
  turn: number | null
  last: KakaoEvent | null
  moves: number
}

interface Props {
  view: TableView
  players: User[]
  /** Eigener Sitz (für "Du") */
  meSeat: number | null
  /** Eigene Knöpfe zeigen + bedienbar */
  canAct: boolean
  /** Knöpfe gesperrt (Karte dreht sich noch, Zug unterwegs) */
  busy: boolean
  onDraw: () => void
  onBank: () => void
}

/** Der Spieltisch: alle Kessel · Stapel + gezogene Karte · Schüssel dieser Runde · zwei große Knöpfe. */
export function KakaoTable({ view, players, meSeat, canAct, busy, onDraw, onBank }: Props) {
  const { last, bowl, turn } = view
  const label = (seat: number) => (seat === meSeat ? 'Du' : players[seat]?.name ?? '…')
  const shown = last?.card && last.kind !== 'kessel' ? last.card : null
  const lost = last?.kind === 'kater' ? last.lost ?? [] : []
  const seen = new Set<Card>()
  const bowlOwner = turn ?? last?.seat ?? 0

  return (
    <div className={styles.table}>
      <div className={styles.kettles}>
        {players.map((p, i) => (
          <Kettle key={p.id} user={p} label={label(i)} items={view.kettles[i] ?? []} active={i === turn}
            fresh={last && last.seat === i && (last.kind === 'kessel' || last.kind === 'sieg') ? last.added : undefined} />
        ))}
      </div>

      <p className={styles.note} role="status">{noteText(last, turn, label)}</p>

      <div className={styles.center}>
        <KakaoCard card={null} count={view.stackCount} />
        {shown ? <KakaoCard key={view.moves} card={shown} flip /> : <div className={styles.placeholder} aria-hidden />}
      </div>

      <div className={styles.bowl}>
        <p className={styles.bowlLabel}>{lost.length ? 'Umgekippt! 💦' : `🥣 Schüssel ${bowlOwner === meSeat ? '(deine)' : `von ${label(bowlOwner)}`}`}</p>
        <div className={styles.bowlCards} key={view.moves}>
          {lost.length ? lost.map((c, i) => <KakaoCard key={i} card={c} small className={styles.tumble} />)
            : bowl.length ? bowl.map((c, i) => {
              const dup = seen.has(c) || (view.kettles[bowlOwner] ?? []).includes(c as Ingredient)
              seen.add(c)
              return <KakaoCard key={i} card={c} small double={dup} />
            }) : <span className={styles.empty} aria-hidden>🥣</span>}
        </div>
      </div>

      {canAct && (
        <div className={styles.buttons}>
          <Button size="lg" className={styles.bigButton} color="#c0702f" disabled={busy} onClick={onDraw}>
            {bowl.length ? 'Noch eine! 🃏' : 'Karte ziehen! 🃏'}
          </Button>
          <Button size="lg" className={styles.bigButton} color="var(--color-success)" disabled={busy || bowl.length === 0} onClick={onBank}>
            Ab in den Kessel! 🫕
          </Button>
        </div>
      )}
    </div>
  )
}
