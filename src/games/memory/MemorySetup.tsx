import { useState } from 'react'
import type { User } from '../../core/types'
import { Avatar } from '../../components/atoms/Avatar'
import { BigButton } from '../../components/atoms/BigButton'
import { DECKS, LEVELS, levelForAge } from './decks'
import type { MemoryDeck, MemoryLevel } from './decks'

export interface MemoryConfig {
  mode: 'hier' | 'online'
  players: User[]
  deck: MemoryDeck
  level: MemoryLevel
}

interface Props {
  me: User
  accounts: User[]
  onStart: (config: MemoryConfig) => void
}

const MAX_PLAYERS = 4

export function MemorySetup({ me, accounts, onStart }: Props) {
  const others = accounts.filter((p) => p.id !== me.id).sort((a, b) => Number(a.role === 'admin') - Number(b.role === 'admin'))
  const [mode, setMode] = useState<'hier' | 'online'>('hier')
  const [partners, setPartners] = useState<User[]>([])
  const [deck, setDeck] = useState<MemoryDeck>(DECKS[0])
  const [level, setLevel] = useState<MemoryLevel>(levelForAge(me.age ?? 8))

  // Mitspieler an-/abwählen; Stufe richtet sich nach dem jüngsten Kind.
  const togglePartner = (p: User) => {
    const next = partners.some((x) => x.id === p.id)
      ? partners.filter((x) => x.id !== p.id)
      : [...partners, p].slice(0, MAX_PLAYERS - 1)
    setPartners(next)
    setLevel(levelForAge(Math.min(...[me, ...next].map((u) => u.age ?? 8))))
  }

  return (
    <div className="memory-setup pop-in">
      <section>
        <h2>Wie wollt ihr spielen?</h2>
        <div className="memory-setup__options">
          <button className={mode === 'hier' ? 'is-active' : ''} onClick={() => setMode('hier')}>
            <span className="memory-setup__icon">📱</span>
            <span>An diesem Tablet</span>
          </button>
          <button className={mode === 'online' ? 'is-active' : ''} onClick={() => setMode('online')}>
            <span className="memory-setup__icon">📱📱</span>
            <span>Jeder am eigenen Tablet</span>
          </button>
        </div>
      </section>

      {mode === 'hier' && (
        <section>
          <h2>Wer spielt mit?</h2>
          <div className="memory-setup__options">
            <button className={partners.length === 0 ? 'is-active' : ''} onClick={() => { setPartners([]); setLevel(levelForAge(me.age ?? 8)) }}>
              <Avatar player={me} size={52} />
              <span>Allein</span>
            </button>
            {others.map((p) => (
              <button key={p.id} className={partners.some((x) => x.id === p.id) ? 'is-active' : ''} onClick={() => togglePartner(p)}>
                <Avatar player={p} size={52} />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>Welche Karten?</h2>
        <div className="memory-setup__options">
          {DECKS.map((d) => (
            <button key={d.id} className={deck.id === d.id ? 'is-active' : ''} onClick={() => setDeck(d)}>
              <span className="memory-setup__icon">{d.icon}</span>
              <span>{d.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Wie schwer?</h2>
        <div className="memory-setup__options">
          {LEVELS.map((l, i) => (
            <button key={l.id} className={level.id === l.id ? 'is-active' : ''} onClick={() => setLevel(l)}>
              <span className="memory-setup__icon">{'⭐'.repeat(i + 1)}</span>
              <span>{l.label} · {l.pairs * 2} Karten</span>
            </button>
          ))}
        </div>
      </section>

      <BigButton size="lg" color="#3bd6a6" onClick={() => onStart({ mode, players: [me, ...partners], deck, level })}>
        {mode === 'online' ? 'Weiter ▶' : "Los geht's! ▶"}
      </BigButton>
    </div>
  )
}
