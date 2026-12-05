import { useState } from 'react'
import type { Player } from '../../core/types'
import { AVATARS, COLORS } from '../../core/defaults'
import { newId } from '../../core/id'
import { Avatar } from '../atoms/Avatar'
import { BigButton } from '../atoms/BigButton'
import './parents.css'

interface Props {
  player?: Player
  onSave: (p: Player) => void
  onRemove?: () => void
  onCancel: () => void
}

export function PlayerEditor({ player, onSave, onRemove, onCancel }: Props) {
  const [draft, setDraft] = useState<Player>(
    player ?? { id: newId(), name: '', age: 6, avatar: AVATARS[2], color: COLORS[2] },
  )
  const set = <K extends keyof Player>(key: K, value: Player[K]) => setDraft((d) => ({ ...d, [key]: value }))

  return (
    <div className="player-editor">
      <div className="player-editor__row">
        <Avatar player={draft} size={72} />
        <input placeholder="Name" value={draft.name} onChange={(e) => set('name', e.target.value)} />
        <label>
          Alter{' '}
          <input type="number" min={2} max={14} value={draft.age} onChange={(e) => set('age', Number(e.target.value))} />
        </label>
      </div>
      <div className="player-editor__choices">
        {AVATARS.map((a) => (
          <button key={a} className={a === draft.avatar ? 'is-active' : ''} onClick={() => set('avatar', a)}>
            {a}
          </button>
        ))}
      </div>
      <div className="player-editor__choices">
        {COLORS.map((c) => (
          <button
            key={c}
            className={`swatch ${c === draft.color ? 'is-active' : ''}`}
            style={{ background: c }}
            onClick={() => set('color', c)}
            aria-label={c}
          />
        ))}
      </div>
      <div className="player-editor__actions">
        <BigButton onClick={() => onSave(draft)} disabled={!draft.name.trim()}>
          Speichern
        </BigButton>
        <BigButton variant="soft" onClick={onCancel}>
          Abbrechen
        </BigButton>
        {onRemove && (
          <BigButton variant="soft" color="#e5484d" onClick={onRemove}>
            Löschen
          </BigButton>
        )}
      </div>
    </div>
  )
}
