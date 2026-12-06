import { useState } from 'react'
import { errorMessage } from '../../core/api/client'
import { useAuth } from '../../core/auth/context'
import { useFeedback } from '../../core/feedback/context'
import type { AdminAccount, StatsMap } from '../../core/types'
import { GAMES } from '../../games/registry'
import { Button } from '../../components/atoms/Button'
import { Spinner } from '../../components/atoms/Spinner'
import { Panel } from '../../components/molecules/Panel'
import { AccountForm } from '../../components/organisms/AccountForm'
import type { AccountFormValue } from '../../components/organisms/AccountForm'
import { AccountList } from '../../components/organisms/AccountList'
import { PinResetDialog } from '../../components/organisms/PinResetDialog'
import { useAdminAccounts } from './useAdminAccounts'

function statLine(stats: StatsMap, userId: number): string {
  return GAMES.filter((g) => stats[userId]?.[g.id]).map((g) => {
    const s = stats[userId][g.id]
    return `${g.emoji} ${s.played}× gespielt, ${s.won}× gewonnen${s.bestEffort !== null && g.recordLabel ? `, ${g.recordLabel(s.bestEffort)}` : ''}`
  }).join(' · ') || 'Noch nicht gespielt'
}

type Editing = { kind: 'new' } | { kind: 'edit'; account: AdminAccount } | { kind: 'pin'; account: AdminAccount } | null

export function AccountsSection() {
  const { me, stats } = useAuth()
  const { toast, confirm } = useFeedback()
  const { accounts, loadError, create, update, setPin, remove } = useAdminAccounts()
  const [editing, setEditing] = useState<Editing>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const open = (e: Editing) => { setFormError(null); setEditing(e) }

  const save = async (value: AccountFormValue) => {
    setBusy(true)
    setFormError(null)
    try {
      const { pin, ...input } = value
      if (editing?.kind === 'edit') await update(editing.account.id, input)
      else await create({ ...input, pin: pin ?? '' })
      toast(editing?.kind === 'edit' ? `${input.name} gespeichert` : `${input.name} angelegt`)
      setEditing(null)
    } catch (e) {
      setFormError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const savePin = async (account: AdminAccount, pin: string) => {
    try {
      await setPin(account.id, pin)
      toast(`Neue PIN für ${account.name} gespeichert`)
      setEditing(null)
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }

  const askDelete = async (account: AdminAccount) => {
    const ok = await confirm({
      title: `${account.name} löschen?`,
      message: 'Das Konto und alle Ergebnisse werden endgültig gelöscht.',
      confirmLabel: 'Endgültig löschen',
      danger: true,
    })
    if (!ok) return
    try {
      await remove(account.id)
      toast(`${account.name} gelöscht`)
    } catch (e) {
      toast(errorMessage(e), 'error')
    }
  }

  return (
    <Panel title="👨‍👩‍👧‍👦 Konten" actions={<Button size="sm" onClick={() => open({ kind: 'new' })}>＋ Neues Konto</Button>}>
      {loadError && <p role="alert">{loadError}</p>}
      {!accounts && !loadError && <Spinner />}
      {accounts && me && (
        <AccountList accounts={accounts} meId={me.id} stats={stats} statLine={statLine}
          onEdit={(a) => open({ kind: 'edit', account: a })}
          onPin={(a) => open({ kind: 'pin', account: a })}
          onDelete={(a) => void askDelete(a)} />
      )}
      {(editing?.kind === 'new' || editing?.kind === 'edit') && (
        <AccountForm account={editing.kind === 'edit' ? editing.account : undefined} busy={busy} error={formError}
          onSubmit={(v) => void save(v)} onCancel={() => setEditing(null)} />
      )}
      {editing?.kind === 'pin' && (
        <PinResetDialog account={editing.account} onSave={(pin) => savePin(editing.account, pin)} onCancel={() => setEditing(null)} />
      )}
    </Panel>
  )
}
