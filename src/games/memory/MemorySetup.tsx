import { useState } from 'react'
import type { Player } from '../../core/types'
import { Avatar } from '../../components/atoms/Avatar'
import { BigButton } from '../../components/atoms/BigButton'
import { DECKS, LEVELS, levelForAge } from './decks'
import type { MemoryDeck, MemoryLevel } from './decks'

export interface MemoryConfig {
  players: Player[]
  deck: MemoryDeck
  level: MemoryLevel
}

interface Props {
  player: Player
  allPlayers: Player[]
  initial?: MemoryConfig
  onStart: (config: MemoryConfig) => void
}

export function MemorySetup({ player, allPlayers, initial, onStart }: Props) {
  const others = allPlayers.filter((p) => p.id !== player.id)
  const [partner, setPartner] = useState<Player | null>(initial?.players[1] ?? null)
  const [deck, setDeck] = useState(initial?.deck ?? DECKS[0])
  const [level, setLevel] = useState(initial?.level ?? levelForAge(player.age))

  // Zu zweit: das jüngere Kind bekommt den leichteren Vorschlag.
  const pickPartner = (p: Player | null) => {
    setPartner(p)
    setLevel(levelForAge(Math.min(player.age, p?.age ?? player.age)))
  }

  return (
    <div className="memory-setup pop-in">
      <section>
        <h2>Wer spielt mit?</h2>
        <div className="memory-setup__options">
          <button className={!partner ? 'is-active' : ''} onClick={() => pickPartner(null)}>
            <Avatar player={player} size={56} />
            <span>Allein</span>
          </button>
          {others.map((p) => (
            <button key={p.id} className={partner?.id === p.id ? 'is-active' : ''} onClick={() => pickPartner(p)}>
              <span className="memory-setup__duo">
                <Avatar player={player} size={44} />
                <Avatar player={p} size={44} />
              </span>
              <span>mit {p.name}</span>
            </button>
          ))}
        </div>
      </section>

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
          {LEVELS.map((l) => (
            <button key={l.id} className={level.id === l.id ? 'is-active' : ''} onClick={() => setLevel(l)}>
              <span className="memory-setup__icon">{'⭐'.repeat(LEVELS.indexOf(l) + 1)}</span>
              <span>{l.label} · {l.pairs * 2} Karten</span>
            </button>
          ))}
        </div>
      </section>

      <BigButton size="lg" color="#3bd6a6" onClick={() => onStart({ players: partner ? [player, partner] : [player], deck, level })}>
        Los geht's! ▶
      </BigButton>
    </div>
  )
}
