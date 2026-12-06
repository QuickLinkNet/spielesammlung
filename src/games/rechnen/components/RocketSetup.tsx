import { useState } from 'react'
import type { User } from '../../../core/types'
import { Avatar } from '../../../components/atoms/Avatar'
import { Button } from '../../../components/atoms/Button'
import { ChoiceGroup } from '../../../components/molecules/ChoiceGroup'
import { GOALS, LEVELS, levelForAge } from '../model/levels'
import type { LevelId } from '../model/levels'
import type { RocketConfig } from '../model/types'
import styles from './RocketSetup.module.css'

interface Props {
  me: User
  accounts: User[]
  initial?: RocketConfig | null
  onStart: (config: RocketConfig) => void
}

const SOLO = '0'

export function RocketSetup({ me, accounts, initial, onStart }: Props) {
  // Kinder zuerst, Eltern danach.
  const others = accounts.filter((p) => p.id !== me.id).sort((a, b) => Number(a.role === 'admin') - Number(b.role === 'admin'))
  const [partnerId, setPartnerId] = useState(String(initial?.players[1]?.user.id ?? SOLO))
  const [levels, setLevels] = useState<Record<number, LevelId>>(
    () => Object.fromEntries(initial?.players.map((p) => [p.user.id, p.level]) ?? []),
  )
  const [goal, setGoal] = useState(String(initial?.goal ?? 10))

  const partner = others.find((o) => String(o.id) === partnerId)
  const players = partner ? [me, partner] : [me]
  const levelOf = (u: User) => levels[u.id] ?? levelForAge(u.age)

  const start = () => onStart({
    players: players.map((user) => ({ user, level: levelOf(user) })),
    goal: Number(goal),
  })

  return (
    <div className={styles.setup}>
      <ChoiceGroup
        title="Wer fliegt mit?"
        selected={partnerId}
        onSelect={setPartnerId}
        choices={[
          { value: SOLO, label: 'Allein', icon: <Avatar user={me} size={48} /> },
          ...others.map((p) => ({ value: String(p.id), label: p.name, icon: <Avatar user={p} size={48} /> })),
        ]}
      />
      {players.map((u) => (
        <ChoiceGroup
          key={u.id}
          title={players.length > 1 ? `Was rechnet ${u.name}?` : 'Was möchtest du rechnen?'}
          selected={levelOf(u)}
          onSelect={(id) => setLevels((l) => ({ ...l, [u.id]: id }))}
          choices={LEVELS.map((l) => ({ value: l.id, label: l.label, icon: l.icon }))}
        />
      ))}
      <ChoiceGroup
        title="Wie weit fliegt die Rakete?"
        selected={goal}
        onSelect={setGoal}
        choices={GOALS.map((g) => ({ value: String(g.value), label: `${g.label} · ${g.value} Aufgaben`, icon: g.icon }))}
      />
      <Button size="lg" color="var(--color-success)" onClick={start}>Abheben! 🚀</Button>
    </div>
  )
}
