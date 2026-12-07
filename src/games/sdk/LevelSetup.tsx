import { useState } from 'react'
import type { User } from '../../core/types'
import { Avatar } from '../../components/atoms/Avatar'
import { Button } from '../../components/atoms/Button'
import { ChoiceGroup } from '../../components/molecules/ChoiceGroup'
import { StickyAction } from '../../components/molecules/StickyAction'
import styles from './LevelSetup.module.css'

/** Runde mit 1–2 Spielern, jeder auf seiner Stufe (Rechen-Rakete, Buchstaben-Zoo …). */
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
  /** Überschrift pro Spieler, z. B. (name) => `Was rechnet ${name}?` */
  levelTitle: (name: string | null) => string
  /** Mitspieler-Auswahl (am selben Gerät). Weglassen = nur allein (neue Spiele: Mehrspieler nur online). */
  partnerTitle?: string
  startLabel: string
  defaultGoal?: number
}

interface Props<L extends string> extends LevelSetupOptions<L> {
  me: User
  accounts: User[]
  initial?: LevelConfig<L> | null
  /** Gespeicherte Stufen je Konto ("Stufe wächst mit") */
  stored?: Record<number, L>
  onStart: (config: LevelConfig<L>) => void
}

const SOLO = '0'

export function LevelSetup<L extends string>({ me, accounts, initial, stored = {}, onStart, levels, levelForAge, goals, goalTitle, levelTitle, partnerTitle, startLabel, defaultGoal = 10 }: Props<L>) {
  // Kinder zuerst, Eltern danach.
  const others = accounts.filter((p) => p.id !== me.id).sort((a, b) => Number(a.role === 'admin') - Number(b.role === 'admin'))
  const [partnerId, setPartnerId] = useState(String(initial?.players[1]?.user.id ?? SOLO))
  const [chosen, setChosen] = useState<Record<number, L>>(() => Object.fromEntries(initial?.players.map((p) => [p.user.id, p.level]) ?? []))
  const [goal, setGoal] = useState(String(initial?.goal ?? defaultGoal))

  const partner = partnerTitle ? others.find((o) => String(o.id) === partnerId) : undefined
  const players = partner ? [me, partner] : [me]
  // Reihenfolge: hier gewählt → gespeichert (wächst mit) → Vorschlag nach Alter
  const levelOf = (u: User) => chosen[u.id] ?? stored[u.id] ?? levelForAge(u.age)

  return (
    <div className={styles.setup}>
      {partnerTitle && (
        <ChoiceGroup
          title={partnerTitle}
          selected={partnerId}
          onSelect={setPartnerId}
          choices={[
            { value: SOLO, label: 'Nur ich', icon: <Avatar user={me} size={48} /> },
            ...others.map((p) => ({ value: String(p.id), label: p.name, icon: <Avatar user={p} size={48} /> })),
          ]}
        />
      )}
      <ChoiceGroup
        title={goalTitle}
        selected={goal}
        onSelect={setGoal}
        choices={goals.map((g) => ({ value: String(g.value), label: `${g.label} · ${g.value}`, icon: g.icon }))}
      />
      {/* Stufen zuletzt: kommt ein Mitspieler dazu, verrutscht darüber nichts mehr. */}
      <div className={styles.levels}>
        {players.map((u) => (
          <ChoiceGroup
            key={u.id}
            title={levelTitle(players.length > 1 ? u.name : null)}
            selected={levelOf(u)}
            onSelect={(id) => setChosen((c) => ({ ...c, [u.id]: id }))}
            choices={levels.map((l) => ({ value: l.id, label: l.label, icon: l.icon }))}
          />
        ))}
      </div>
      <StickyAction>
        <Button size="lg" color="var(--color-success)"
          onClick={() => onStart({ players: players.map((user) => ({ user, level: levelOf(user) })), goal: Number(goal) })}>
          {startLabel}
        </Button>
      </StickyAction>
    </div>
  )
}
