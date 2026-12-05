import { useState } from 'react'
import type { FormEvent } from 'react'
import type { AccountInput, Role, User } from '../../core/types'
import { AVATARS, COLORS } from '../../core/defaults'
import { Avatar } from '../atoms/Avatar'
import { Button } from '../atoms/Button'
import { Select } from '../atoms/Select'
import { TextField } from '../atoms/TextField'
import { ColorPicker } from '../molecules/ColorPicker'
import { EmojiPicker } from '../molecules/EmojiPicker'
import { Modal } from '../molecules/Modal'
import styles from './AccountForm.module.css'

export type AccountFormValue = AccountInput & { pin?: string }

interface Props {
  /** Bestehendes Konto bearbeiten; ohne = neues Konto (dann mit PIN-Feld) */
  account?: User
  busy?: boolean
  error?: string | null
  onSubmit: (value: AccountFormValue) => void
  onCancel: () => void
}

const ROLES = [
  { value: 'kind', label: 'Kind' },
  { value: 'admin', label: 'Eltern (Verwaltung)' },
]

export function AccountForm({ account, busy, error, onSubmit, onCancel }: Props) {
  const [v, setV] = useState<AccountFormValue>(() =>
    account
      ? { name: account.name, role: account.role, avatar: account.avatar, color: account.color, age: account.age }
      : { name: '', role: 'kind', avatar: AVATARS[2], color: COLORS[2], age: null, pin: '' },
  )
  const set = <K extends keyof AccountFormValue>(key: K, value: AccountFormValue[K]) => setV((x) => ({ ...x, [key]: value }))
  const isNew = !account
  const valid = v.name.trim() !== '' && (!isNew || /^\d{4}$/.test(v.pin ?? ''))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (valid && !busy) onSubmit({ ...v, name: v.name.trim() })
  }

  return (
    <Modal title={isNew ? 'Neues Konto' : `${account.name} bearbeiten`} onClose={onCancel} width={560}>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.preview}>
          <Avatar user={v} size={84} />
          <strong>{v.name || 'Name'}</strong>
        </div>
        <div className={styles.grid}>
          <TextField label="Name" value={v.name} maxLength={30} onChange={(e) => set('name', e.target.value)} autoFocus required />
          <TextField label="Alter (optional)" type="number" inputMode="numeric" min={1} max={120} value={v.age ?? ''}
            onChange={(e) => set('age', e.target.value ? Number(e.target.value) : null)} />
          <Select label="Rolle" options={ROLES} value={v.role} onChange={(e) => set('role', e.target.value as Role)} />
          {isNew && (
            <TextField label="PIN (4 Ziffern)" inputMode="numeric" autoComplete="off" maxLength={4} value={v.pin ?? ''}
              onChange={(e) => set('pin', e.target.value.replace(/\D/g, '').slice(0, 4))} className={styles.pin} />
          )}
        </div>
        <EmojiPicker label="Bild" options={AVATARS} value={v.avatar} onChange={(a) => set('avatar', a)} />
        <ColorPicker label="Farbe" options={COLORS} value={v.color} onChange={(c) => set('color', c)} />
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}>
          <Button variant="soft" onClick={onCancel}>Abbrechen</Button>
          <Button type="submit" disabled={!valid || busy}>{busy ? 'Speichert …' : 'Speichern'}</Button>
        </div>
      </form>
    </Modal>
  )
}
