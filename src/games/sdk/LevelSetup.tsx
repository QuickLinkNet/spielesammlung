import { useState } from 'react'
import type { User } from '../../core/types'
import { Button } from '../../components/atoms/Button'
import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import { StickyAction } from '../../components/molecules/StickyAction'
import styles from './LevelSetup.module.css'

/** Eine Runde auf der eigenen Stufe (Rechen-Rakete, Buchstaben-Zoo …). Mehrspieler gibt es nur online im Duell. */
export interface LevelConfig<L extends string> {
  players: { user: User; level: L }[]
  goal: number
}

export interface LevelSetupOptions<L extends string> {
  levels: readonly { id: L; label: string; icon: string }[]
  levelForAge: (age: number | null) => L
  goals: readonly { value: number; label: string; icon: string }[]
  /** z. B. "Wie weit fliegt die Rakete?" */
  goalTitle: string
  /** Überschrift der Stufenwahl, z. B. "Was möchtest du rechnen?" */
  levelTitle: string
  startLabel: string
  defaultGoal?: number
}

interface Props<L extends string> extends LevelSetupOptions<L> {
  me: User
  initial?: LevelConfig<L> | null
  /** Gespeicherte Stufen je Konto ("Stufe wächst mit") */
  stored?: Record<number, L>
  onStart: (config: LevelConfig<L>) => void
}

export function LevelSetup<L extends string>({ me, initial, stored = {}, onStart, levels, levelForAge, goals, goalTitle, levelTitle, startLabel, defaultGoal = 10 }: Props<L>) {
  const [chosen, setChosen] = useState<L | null>(() => initial?.players.find((p) => p.user.id === me.id)?.level ?? null)
  const [goal, setGoal] = useState(String(initial?.goal ?? defaultGoal))
  // Reihenfolge: hier gewählt → gespeichert (wächst mit) → Vorschlag nach Alter
  const level = chosen ?? stored[me.id] ?? levelForAge(me.age)

  return (
    <div className={styles.setup}>
      <ChoiceGroup
        title={goalTitle}
        selected={goal}
        onSelect={setGoal}
        choices={goals.map((g) => ({ value: String(g.value), label: `${g.label} · ${g.value}`, icon: g.icon }))}
      />
      <div className={styles.levels}>
        <ChoiceGroup
          title={levelTitle}
          selected={level}
          onSelect={setChosen}
          choices={levels.map((l) => ({ value: l.id, label: l.label, icon: l.icon }))}
        />
      </div>
      <StickyAction>
        <Button size="lg" color="var(--color-success)" onClick={() => onStart({ players: [{ user: me, level }], goal: Number(goal) })}>
          {startLabel}
        </Button>
      </StickyAction>
    </div>
  )
}
