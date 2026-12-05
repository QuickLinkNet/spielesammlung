import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { totalStars, useAuth } from '../core/auth/context'
import { errorMessage } from '../core/api/client'
import type { User } from '../core/types'
import { PlayerCard } from '../components/molecules/PlayerCard'
import { PinPad } from '../components/organisms/PinPad'
import { PageLayout } from '../components/templates/PageLayout'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { accounts, stats, login } = useAuth()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<User | null>(null)

  const submit = useCallback(async (pin: string) => {
    if (!selected) return null
    try {
      await login(selected.id, pin)
      navigate('/spiele', { replace: true })
      return null
    } catch (e) {
      return errorMessage(e)
    }
  }, [selected, login, navigate])

  if (selected) {
    return (
      <PageLayout center>
        <PinPad user={selected} onSubmit={submit} onCancel={() => setSelected(null)} />
      </PageLayout>
    )
  }

  const kids = accounts.filter((a) => a.role === 'kind')
  const adults = accounts.filter((a) => a.role === 'admin')
  return (
    <PageLayout center>
      <span className={styles.logo} aria-hidden>🎲</span>
      <h1 className={styles.title}>Wer spielt?</h1>
      <div className={styles.kids}>
        {kids.map((p, i) => (
          <PlayerCard key={p.id} player={p} stars={totalStars(stats, p.id)} onClick={() => setSelected(p)} delay={i * 0.08} />
        ))}
      </div>
      {adults.length > 0 && (
        <div className={styles.adults}>
          {adults.map((p) => <PlayerCard key={p.id} player={p} compact onClick={() => setSelected(p)} />)}
        </div>
      )}
    </PageLayout>
  )
}
