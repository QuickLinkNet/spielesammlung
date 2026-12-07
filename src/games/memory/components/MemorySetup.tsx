import { useState } from 'react'
import type { User } from '../../../core/types'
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
  /** allein an diesem Tablet oder online – schon in der Lobby gewählt (Mitspieler gibt es nur online) */
  mode: MemoryConfig['mode']
  initial?: MemoryConfig | null
  busy?: boolean
  onStart: (config: MemoryConfig) => void
}

export function MemorySetup({ me, mode, initial, busy = false, onStart }: Props) {
  const [deckId, setDeckId] = useState(initial?.deck.id ?? DECKS[0].id)
  const [levelId, setLevelId] = useState<MemoryLevel['id']>(initial?.level.id ?? levelForAge(me.age).id)

  const start = () => onStart({
    mode,
    players: [me],
    deck: DECKS.find((d) => d.id === deckId) ?? DECKS[0],
    level: LEVELS.find((l) => l.id === levelId) ?? LEVELS[0],
  })

  return (
    <div className={styles.setup}>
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
