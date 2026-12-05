import { useCallback, useState } from 'react'
import type { User } from '../../../core/types'
import { errorMessage } from '../../../core/api/client'
import { roomsApi } from '../../../core/api/rooms'
import { usePolling } from '../../../core/hooks/usePolling'
import { useFeedback } from '../../../core/feedback/context'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { TopBar } from '../../../components/organisms/TopBar'
import { PageLayout } from '../../../components/templates/PageLayout'
import type { MemoryConfig } from '../model/types'
import type { MemoryRoom, MemoryServerView } from './useRoom'
import styles from './Online.module.css'

interface Props {
  me: User
  accounts: User[]
  config: MemoryConfig
  onEnter: (code: string) => void
  onBack: () => void
}

const MAX_SEATS = 4

export function OnlineLobby({ me, accounts, config, onEnter, onBack }: Props) {
  const { toast } = useFeedback()
  const [rooms, setRooms] = useState<MemoryRoom[] | null>(null)
  const [offline, setOffline] = useState(false)
  const [busy, setBusy] = useState(false)
  const byId = (id: number) => accounts.find((a) => a.id === id)

  const poll = useCallback(async () => {
    try {
      setRooms(await roomsApi.list<MemoryServerView>())
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }, [])
  usePolling(poll, 2000)

  const enter = async (fn: () => Promise<MemoryRoom>) => {
    if (busy) return
    setBusy(true)
    try {
      onEnter((await fn()).code)
    } catch (e) {
      toast(errorMessage(e), 'error')
      setBusy(false)
    }
  }

  const create = () => enter(() => roomsApi.create<MemoryServerView>('memory', {
    faces: config.deck.faces, pairs: config.level.pairs, deckLabel: config.deck.label,
  }))

  return (
    <PageLayout width="narrow" header={<TopBar title="📱📱 Online-Memory" back={onBack} />}>
      <div className={styles.lobby}>
        <Button size="lg" color="var(--color-success)" onClick={() => void create()} disabled={busy}>＋ Neues Spiel öffnen</Button>
        <p className={styles.hint}>{config.deck.icon} {config.deck.label} · {config.level.pairs * 2} Karten – die anderen tippen dann auf „Mitspielen“.</p>
        {offline && <p className={styles.error} role="alert">Keine Verbindung zum Server.</p>}

        <h2 className={styles.heading}>Offene Spiele</h2>
        {rooms === null ? <Spinner /> : rooms.length === 0 ? (
          <p className={styles.hint}>Gerade wartet niemand. Öffne einfach ein neues Spiel!</p>
        ) : (
          <ul className={styles.rooms}>
            {rooms.map((r) => {
              const mine = r.playerIds.includes(me.id)
              const full = r.playerIds.length >= MAX_SEATS
              return (
                <li key={r.code} className={styles.room}>
                  <div className={styles.avatars}>
                    {r.playerIds.map((id) => { const u = byId(id); return u && <Avatar key={id} user={u} size={48} /> })}
                  </div>
                  <div className={styles.info}>
                    <b>{byId(r.hostId)?.name ?? '?'}s Spiel</b>
                    <span className={styles.hint}>{r.deckLabel} · {r.pairs * 2} Karten · {r.playerIds.length}/{MAX_SEATS}</span>
                  </div>
                  <Button color={mine ? undefined : '#ff7a45'} disabled={busy || (!mine && (r.status !== 'waiting' || full))}
                    onClick={() => void enter(() => roomsApi.join<MemoryServerView>(r.code))}>
                    {mine ? 'Zurück ins Spiel' : full ? 'Voll' : 'Mitspielen'}
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </PageLayout>
  )
}
