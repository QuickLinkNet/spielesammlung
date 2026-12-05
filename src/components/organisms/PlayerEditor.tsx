import { useState } from 'react'
import type { Role, User } from '../../core/types'
import { AVATARS, COLORS } from '../../core/defaults'
import { Avatar } from '../atoms/Avatar'
import { BigButton } from '../atoms/BigButton'
import './parents.css'

export interface AccountDraft extends Omit<User, 'id'> {
  id?: number
  pin: string
}

interface Props {
  user?: User
  error?: string | null
  onSave: (draft: AccountDraft) => void
  onRemove?: () => void
  onCancel: () => void
}

export function PlayerEditor({ user, error, onSave, onRemove, onCancel }: Props) {
  const [d, setD] = useState<AccountDraft>(
    user ? { ...user, pin: '' } : { name: '', role: 'kind', age: 6, avatar: AVATARS[2], color: COLORS[2], pin: '' },
  )
  const set = <K extends keyof AccountDraft>(key: K, value: AccountDraft[K]) => setD((x) => ({ ...x, [key]: value }))
  const pinOk = user ? d.pin === '' || /^\d{4}$/.test(d.pin) : /^\d{4}$/.test(d.pin)

  return (
    <div className="player-editor">
      <div className="player-editor__row">
        <Avatar player={d} size={72} />
        <input placeholder="Name" value={d.name} onChange={(e) => set('name', e.target.value)} />
        <label>
          Alter{' '}
          <input type="number" min={2} max={99} value={d.age ?? ''}
            onChange={(e) => set('age', e.target.value ? Number(e.target.value) : null)} />
        </label>
        <select value={d.role} onChange={(e) => set('role', e.target.value as Role)}>
          <option value="kind">Kind</option>
          <option value="admin">Eltern (Admin)</option>
        </select>
        <label>
          PIN{' '}
          <input className="player-editor__pin" inputMode="numeric" maxLength={4}
            placeholder={user ? 'unverändert' : '4 Ziffern'} value={d.pin}
            onChange={(e) => set('pin', e.target.value.replace(/\D/g, '').slice(0, 4))} />
        </label>
      </div>
      <div className="player-editor__choices">
        {AVATARS.map((a) => (
          <button key={a} className={a === d.avatar ? 'is-active' : ''} onClick={() => set('avatar', a)}>{a}</button>
        ))}
      </div>
      <div className="player-editor__choices">
        {COLORS.map((c) => (
          <button key={c} className={`swatch ${c === d.color ? 'is-active' : ''}`} style={{ background: c }}
            onClick={() => set('color', c)} aria-label={c} />
        ))}
      </div>
      {error && <p className="player-editor__error">{error}</p>}
      <div className="player-editor__actions">
        <BigButton onClick={() => onSave(d)} disabled={!d.name.trim() || !pinOk}>Speichern</BigButton>
        <BigButton variant="soft" onClick={onCancel}>Abbrechen</BigButton>
        {onRemove && <BigButton variant="soft" color="#e5484d" onClick={onRemove}>Löschen</BigButton>}
      </div>
    </div>
  )
}
