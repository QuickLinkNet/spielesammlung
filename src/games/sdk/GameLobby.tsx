import { useCallback, useState } from 'react'
import type { User } from '../../core/types'
import { errorMessage } from '../../core/api/client'
import { roomsApi } from '../../core/api/rooms'
import type { Room } from '../../core/api/rooms'
import { usePolling } from '../../core/hooks/usePolling'
import { useFeedback } from '../../core/feedback/context'
import { Avatar } from '../../components/atoms/Avatar'
import { Button } from '../../components/atoms/Button'
import { Spinner } from '../../components/atoms/Spinner'
import { TopBar } from '../../components/organisms/TopBar'
import { PageLayout } from '../../components/templates/PageLayout'
import { findGame } from '../registry'
import styles from './GameLobby.module.css'

export interface OnlineLobbyOptions {
  /** Kurzbeschreibung eines offenen Raums, z. B. "Tiere · 12 Karten" */
  roomLabel: (room: Room) => string
  maxSeats: number
  onJoined: (code: string) => void
  onNewOnline: () => void
  /** Text auf dem Online-Knopf (Standard: "Online-Spiel eröffnen") */
  label?: string
  hint?: string
}

/** Zusatz-Knopf eines Spiels in der Lobby (z. B. „🎓 Üben“). glow = sanft hervorheben, mit kleinem Hinweis darüber. */
export interface LobbyAction {
  icon: string
  label: string
  hint: string
  onClick: () => void
  glow?: string
}

interface Props {
  gameId: string
  me: User
  accounts: User[]
  /** "Wie letztes Mal": Beschreibung + Start; ohne = Knopf fehlt */
  quick?: { label: string; onStart: () => void } | null
  onNew: () => void
  /** Text auf dem Neu-Knopf (Standard: "Neues Spiel") */
  newLabel?: string
  newHint?: string
  /** Spiel-eigene Zusatz-Knöpfe (unter den anderen) */
  extras?: LobbyAction[]
  /** Nur Spiele mit Online-Modus: offene + eigene laufende Spiele */
  online?: OnlineLobbyOptions
  onExit: () => void
}

/**
 * Erster Bildschirm jedes Spiels: sofort spielen, beitreten oder neu eröffnen –
 * Einstellungen (Motive, Schwierigkeit, Mitspieler) kommen erst danach.
 */
export function GameLobby({ gameId, me, accounts, quick, onNew, newLabel = 'Neues Spiel', newHint, extras = [], online, onExit }: Props) {
  const game = findGame(gameId)
  return (
    <PageLayout width="narrow" header={<TopBar title={`${game?.emoji ?? ''} ${game?.title ?? ''}`} back={onExit} />}>
      <div className={styles.lobby}>
        <p className={styles.intro}>{game?.description}</p>
        <div className={styles.actions}>
          {quick && (
            <button type="button" className={`${styles.big} ${styles.quick}`} onClick={quick.onStart}>
              <span className={styles.icon} aria-hidden>🔁</span>
              <span><b>Wie letztes Mal</b><small>{quick.label}</small></span>
            </button>
          )}
          <button type="button" className={`${styles.big} ${styles.new}`} onClick={onNew}>
            <span className={styles.icon} aria-hidden>＋</span>
            <span><b>{newLabel}</b><small>{newHint ?? 'Einstellungen wählen'}</small></span>
          </button>
          {extras.map((x) => (
            <button key={x.label} type="button" className={`${styles.big} ${styles.extra} ${x.glow ? styles.glow : ''}`} onClick={x.onClick}>
              {x.glow && <span className={styles.badge}>{x.glow}</span>}
              <span className={styles.icon} aria-hidden>{x.icon}</span>
              <span><b>{x.label}</b><small>{x.hint}</small></span>
            </button>
          ))}
          {online && (
            <button type="button" className={`${styles.big} ${styles.online}`} onClick={online.onNewOnline}>
              <span className={styles.icon} aria-hidden>📱📱</span>
              <span><b>{online.label ?? 'Online-Spiel eröffnen'}</b><small>{online.hint ?? 'jeder am eigenen Tablet'}</small></span>
            </button>
          )}
        </div>
        {online && <OpenRooms gameId={gameId} me={me} accounts={accounts} options={online} />}
      </div>
    </PageLayout>
  )
}

function OpenRooms({ gameId, me, accounts, options }: { gameId: string; me: User; accounts: User[]; options: OnlineLobbyOptions }) {
  const { toast, confirm } = useFeedback()
  const [rooms, setRooms] = useState<Room[] | null>(null)
  const [offline, setOffline] = useState(false)
  const [busy, setBusy] = useState(false)
  const byId = (id: number) => accounts.find((a) => a.id === id)

  const poll = useCallback(async () => {
    try {
      const next = (await roomsApi.list(gameId)).filter((r) => r.gameId === gameId)
      setRooms((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }, [gameId])
  usePolling(poll, 2000)

  const join = async (room: Room) => {
    if (busy) return
    if (room.playerIds.includes(me.id)) return options.onJoined(room.code)
    setBusy(true)
    try {
      options.onJoined((await roomsApi.join(room.code)).code)
    } catch (e) {
      toast(errorMessage(e), 'error')
      setBusy(false)
    }
  }

  /** Eigenes Spiel aus der Lobby heraus verlassen – danach taucht es nie wieder auf. */
  const leave = async (room: Room) => {
    const ok = await confirm({
      title: room.status === 'waiting' && room.hostId !== me.id ? 'Aus dem Warteraum gehen?' : 'Spiel beenden?',
      message: room.status === 'playing' ? 'Das Spiel ist dann für alle vorbei.' : 'Du bist dann nicht mehr dabei.',
      confirmLabel: 'Ja, raus',
    })
    if (!ok) return
    try {
      await roomsApi.leave(room.code)
      setRooms((prev) => prev?.filter((r) => r.code !== room.code) ?? prev)
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  return (
    <section className={styles.rooms} aria-label="Offene Spiele">
      <h2>Offene Spiele</h2>
      {offline && <p className={styles.error} role="alert">Keine Verbindung zum Server.</p>}
      {rooms === null ? <Spinner /> : rooms.length === 0 ? (
        <p className={styles.hint}>Gerade wartet niemand – eröffne einfach ein Spiel!</p>
      ) : (
        <ul>
          {rooms.map((r) => {
            const mine = r.playerIds.includes(me.id)
            const full = r.playerIds.length >= options.maxSeats
            const label = mine ? (r.status === 'waiting' ? 'Zurück zum Warteraum' : 'Weiterspielen') : full ? 'Voll' : 'Mitspielen'
            return (
              <li key={r.code} className={styles.room}>
                <div className={styles.avatars}>
                  {r.playerIds.map((id) => { const u = byId(id); return u && <Avatar key={id} user={u} size={48} /> })}
                </div>
                <div className={styles.info}>
                  <b>{byId(r.hostId)?.name ?? '?'}s Spiel {r.status === 'waiting' ? '' : '· läuft'}</b>
                  <span className={styles.hint}>{options.roomLabel(r)} · {r.playerIds.length}/{options.maxSeats}</span>
                </div>
                <Button color={mine ? undefined : '#ff7a45'} disabled={busy || (!mine && (r.status !== 'waiting' || full))}
                  onClick={() => void join(r)}>{label}</Button>
                {mine && (
                  <button type="button" className={styles.leave} aria-label="Spiel verlassen" title="Spiel verlassen"
                    onClick={() => void leave(r)}>✕</button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
