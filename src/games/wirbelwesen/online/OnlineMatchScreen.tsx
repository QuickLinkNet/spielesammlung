import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { ApiError, errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import type { Room } from '../../../core/api/rooms'
import { useFeedback } from '../../../core/feedback/context'
import type { User } from '../../../core/types'
import { MatchScreen } from '../components/MatchScreen'
import type { Side } from '../model/types'
import { OnlineMatch } from '../play/OnlineMatch'
import type { WireThrow } from '../play/OnlineMatch'
import type { WirbelView } from './types'
import styles from './Online.module.css'

interface Props {
  code: string
  view: WirbelView
  seat: Side
  me: User
  rival: User
  /** neue Antwort vom Server übernehmen (wie beim Polling) */
  apply: (room: Room<WirbelView>) => void
  onOver: (detail: string | null) => void
  onBack: () => void
}

/** Ohne Netz: Wurf so oft neu senden (alle 1,5 s), danach gilt wieder der Stand vom Server */
const RETRIES = 40

interface Links {
  view: WirbelView
  apply: (room: Room<WirbelView>) => void
  toast: (text: string, tone?: 'error') => void
  setSending: (on: boolean) => void
}

/** Steuerer anlegen; ein fertiger Wurf geht an den Server (ohne Netz: nochmal versuchen, bei Ablehnung gilt der Server-Stand). */
function startMatch(code: string, view: WirbelView, seat: Side, links: Links): OnlineMatch {
  const send = (w: WireThrow, tries = 0): void => {
    links.setSending(true)
    roomsApi.act<WirbelView>(code, { type: 'throw', ...w }).then((room) => {
      match.seen = Math.max(match.seen, room.game?.last?.n ?? 0)
      links.apply(room)
      links.setSending(false)
    }, (e: unknown) => {
      if (!(e instanceof ApiError) && tries < RETRIES) return void window.setTimeout(() => send(w, tries + 1), 1500)
      links.setSending(false)
      links.toast(errorMessage(e), 'error')
      const snap = links.view.snap
      if (snap) match.resync(snap)
    })
  }
  const match = new OnlineMatch({
    seat, starter: view.starter, modes: [view.modes[0] ?? 'leicht', view.modes[1] ?? 'leicht'],
    teams: [view.picks[0], view.picks[1]], snap: view.snap, seen: view.last?.n ?? 0, send,
  })
  return match
}

/** Die Arena online: eigener Zug lokal, Gegnerzug als Wiederholung, sobald er per Polling eintrifft. */
export function OnlineMatchScreen({ code, view, seat, me, rival, apply, onOver, onBack }: Props) {
  const { toast } = useFeedback()
  // Würfe bis hierher stecken schon im Endstand – nur neuere werden nachgespielt
  const [sending, setSending] = useState(false)
  // Verbindung Steuerer ↔ Server (wird bei jedem Zeichnen aufgefrischt)
  const [links] = useState<Links>(() => ({ view, apply, toast, setSending }))
  useEffect(() => { Object.assign(links, { view, apply, toast }) })

  const [match] = useState(() => startMatch(code, view, seat, links))
  useSyncExternalStore(match.subscribe, match.getVersion)

  // Gegnerwurf eingetroffen → Wiederholung
  useEffect(() => {
    const last = view.last
    if (last && view.snap) match.deliver({ ...last, snap: view.snap })
  }, [view.last, view.snap, match])

  const over = useCallback((_: Side, detail: string | null) => onOver(detail), [onOver])
  const banner = match.state.phase === 'over' ? null
    : sending ? <p className={styles.banner}>📡 Wurf wird geschickt …</p>
    : match.waiting ? <p className={styles.banner}>🌀 <b style={{ color: rival.color }}>{rival.name}</b> ist dran …</p> : null

  return <MatchScreen me={me} owl={rival} level="leicht" mode={match.state.modes[0]} teams={[picks(view, seat, 0), picks(view, seat, 1)]}
    starter={match.state.turn} onOver={over} onBack={onBack} create={() => match} banner={banner}
    intro={view.last ? (match.state.turn === 0 ? 'Weiter geht’s – du bist dran!' : `Weiter geht’s – ${rival.name} ist dran`) : undefined} />
}

/** Team einer Seite in meiner Sicht (0 = ich). */
const picks = (view: WirbelView, seat: Side, side: Side) => view.picks[side === 0 ? seat : 1 - seat]
