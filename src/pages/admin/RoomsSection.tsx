import { useCallback, useEffect, useState } from 'react'
import { authApi } from '../../core/api/endpoints'
import { errorMessage } from '../../core/api/client'
import { roomsApi } from '../../core/api/rooms'
import type { AdminRoom } from '../../core/api/rooms'
import { useFeedback } from '../../core/feedback/context'
import type { User } from '../../core/types'
import { findGame } from '../../games/registry'
import { Button } from '../../components/atoms/Button'
import { Panel } from '../../components/molecules/Panel'

const STATUS: Record<string, string> = { waiting: 'wartet', playing: 'läuft', finished: 'fertig' }

/** "vor 5 min" / "vor 3 h" / "vor 2 Tagen" */
function since(unix: number): string {
  const min = Math.max(0, Math.round((Date.now() / 1000 - unix) / 60))
  if (min < 60) return `vor ${min} min`
  if (min < 48 * 60) return `vor ${Math.round(min / 60)} h`
  return `vor ${Math.round(min / 1440)} Tagen`
}

/**
 * Offene Online-Räume für Eltern. Hängende Räume schließt der Server von selbst –
 * hier kann man trotzdem nachsehen und einzelne sofort schließen.
 */
export function RoomsSection() {
  const { toast } = useFeedback()
  const [rooms, setRooms] = useState<AdminRoom[] | null>(null)
  const [users, setUsers] = useState<User[]>([])

  const load = useCallback(() => {
    roomsApi.adminList().then(setRooms).catch((e) => toast(errorMessage(e), 'error'))
  }, [toast])
  useEffect(() => {
    load()
    authApi.accounts().then(setUsers).catch(() => undefined)
  }, [load])

  const close = async (code: string) => {
    try {
      await roomsApi.adminClose(code)
      load()
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }
  const name = (id: number) => users.find((u) => u.id === id)?.name ?? '?'

  return (
    <Panel title="📱 Offene Online-Spiele">
      <p>Räumt sich von selbst auf: Warteräume nach 2 h, Partien ohne Zug nach 36 h, fertige Partien nach 30 min.</p>
      {rooms === null ? <p>Lade …</p> : rooms.length === 0 ? <p>Gerade ist kein Online-Spiel offen.</p> : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
          {rooms.map((r) => (
            <li key={r.code} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ flex: '1 1 200px' }}>
                <b>{findGame(r.gameId)?.emoji} {findGame(r.gameId)?.title ?? r.gameId}</b> · {STATUS[r.status] ?? r.status}
                <br /><small>{r.playerIds.map(name).join(', ')} · {since(r.updatedAt)}</small>
              </span>
              <Button variant="soft" onClick={() => void close(r.code)}>Schließen</Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
