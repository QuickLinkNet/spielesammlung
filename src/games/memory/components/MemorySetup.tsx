import { useState } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { ChoiceGroup } from '../../../components/molecules/ChoiceGroup'
import { StickyAction } from '../../../components/molecules/StickyAction'
import { DECKS, LEVELS, levelForAge } from '../model/decks'
import type { MemoryLevel } from '../model/decks'
import type { MemoryConfig } from '../model/types'
import styles from './MemorySetup.module.css'

export const MAX_PLAYERS = 4

interface Props {
  me: User
  accounts: User[]
  /** an diesem Tablet oder online – schon in der Lobby gewählt */
  mode: MemoryConfig['mode']
  initial?: MemoryConfig | null
  busy?: boolean
  onStart: (config: MemoryConfig) => void
}

const youngest = (users: User[]) => Math.min(...users.map((u) => u.age ?? 8))

export function MemorySetup({ me, accounts, mode, initial, busy = false, onStart }: Props) {
  // Kinder zuerst, Eltern danach.
  const others = accounts.filter((p) => p.id !== me.id).sort((a, b) => Number(a.role === 'admin') - Number(b.role === 'admin'))
  const [partnerIds, setPartnerIds] = useState<number[]>(initial?.players.slice(1).map((p) => p.id) ?? [])
  const [deckId, setDeckId] = useState(initial?.deck.id ?? DECKS[0].id)
  const [levelId, setLevelId] = useState<MemoryLevel['id']>(initial?.level.id ?? levelForAge(me.age).id)

  const partners = others.filter((o) => partnerIds.includes(o.id))

  const togglePartner = (id: string) => {
    const n = Number(id)
    if (n === 0) {
      setPartnerIds([])
      setLevelId(levelForAge(me.age).id)
      return
    }
    const next = partnerIds.includes(n) ? partnerIds.filter((x) => x !== n) : [...partnerIds, n].slice(0, MAX_PLAYERS - 1)
    setPartnerIds(next)
    setLevelId(levelForAge(youngest([me, ...others.filter((o) => next.includes(o.id))])).id)
  }

  const start = () => onStart({
    mode,
    players: mode === 'hier' ? [me, ...partners] : [me],
    deck: DECKS.find((d) => d.id === deckId) ?? DECKS[0],
    level: LEVELS.find((l) => l.id === levelId) ?? LEVELS[0],
  })

  return (
    <div className={styles.setup}>
      {mode === 'hier' && (
        <ChoiceGroup
          title={`Wer spielt mit? (bis ${MAX_PLAYERS} Spieler)`}
          selected={partnerIds.length === 0 ? ['0'] : partnerIds.map(String)}
          onSelect={togglePartner}
          choices={[
            { value: '0', label: 'Nur ich', icon: <Avatar user={me} size={48} /> },
            ...others.map((p) => ({ value: String(p.id), label: p.name, icon: <Avatar user={p} size={48} /> })),
          ]}
        />
      )}
      <ChoiceGroup
        title="Welche Karten?"
        selected={deckId}
        onSelect={setDeckId}
        choices={DECKS.map((d) => ({ value: d.id, label: d.label, icon: d.icon }))}
      />
      <ChoiceGroup
        title="Wie schwer?"
        selected={levelId}
        onSelect={setLevelId}
        choices={LEVELS.map((l, i) => ({ value: l.id, label: `${l.label} · ${l.pairs * 2} Karten`, icon: '⭐'.repeat(i + 1) }))}
      />
      <StickyAction>
        <Button size="lg" color="var(--color-success)" onClick={start} disabled={busy}>
          {mode === 'online' ? 'Online-Spiel eröffnen ▶' : "Los geht's! ▶"}
        </Button>
      </StickyAction>
    </div>
  )
}
