import type { AdminAccount, StatsMap } from '../../core/types'
import { Avatar } from '../atoms/Avatar'
import { Button } from '../atoms/Button'
import styles from './AccountList.module.css'

interface Props {
  accounts: AdminAccount[]
  meId: number
  stats: StatsMap
  statLine: (stats: StatsMap, userId: number) => string
  onEdit: (a: AdminAccount) => void
  onPin: (a: AdminAccount) => void
  onDelete: (a: AdminAccount) => void
}

export function AccountList({ accounts, meId, stats, statLine, onEdit, onPin, onDelete }: Props) {
  return (
    <ul className={styles.list}>
      {accounts.map((a) => (
        <li key={a.id} className={styles.row}>
          <Avatar user={a} size={52} />
          <div className={styles.info}>
            <div className={styles.name}>
              {a.name}
              <span className={styles.badge} data-role={a.role}>{a.role === 'admin' ? 'Eltern' : 'Kind'}</span>
              {a.age && <span className={styles.sub}>{a.age} J.</span>}
              {a.locked && <span className={styles.locked}>🔒 gesperrt</span>}
              {a.id === meId && <span className={styles.sub}>(du)</span>}
            </div>
            <div className={styles.sub}>{statLine(stats, a.id)}</div>
          </div>
          <div className={styles.actions}>
            <Button size="sm" variant="soft" onClick={() => onEdit(a)}>✏️ Bearbeiten</Button>
            <Button size="sm" variant="soft" color="#ff7a45" onClick={() => onPin(a)}>🔑 PIN</Button>
            <Button size="sm" variant="soft" color="#e5484d" onClick={() => onDelete(a)} disabled={a.id === meId}
              title={a.id === meId ? 'Das eigene Konto kann nicht gelöscht werden' : undefined}>🗑️</Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
