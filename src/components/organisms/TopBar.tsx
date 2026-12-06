import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../core/auth/context'
import { useFeedback } from '../../core/feedback/context'
import { useInstall } from '../../core/hooks/useInstall'
import { promptInstall } from '../../core/install'
import { Avatar } from '../atoms/Avatar'
import { IconButton } from '../atoms/IconButton'
import { IosInstallHint } from './IosInstallHint'
import styles from './TopBar.module.css'

interface Props {
  title: string
  /** Zurück-Pfeil: Ziel-Route oder eigene Aktion */
  back?: string | (() => void)
  /** Ersetzt das Konto-Menü rechts */
  right?: ReactNode
}

export function TopBar({ title, back, right }: Props) {
  const navigate = useNavigate()
  const { me, logout } = useAuth()
  const { confirm } = useFeedback()
  const [open, setOpen] = useState(false)
  const [iosHint, setIosHint] = useState(false)
  const install = useInstall()
  const menuRef = useRef<HTMLDivElement>(null)

  // Menü schließt bei Tipp daneben.
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const goBack = () => (typeof back === 'function' ? back() : back && navigate(back))

  return (
    <header className={styles.bar}>
      <div className={styles.left}>{back && <IconButton label="Zurück" onClick={goBack}>⬅</IconButton>}</div>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.right} ref={menuRef}>
        {right ?? (me && (
          <>
            <button type="button" className={styles.player} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
              <Avatar user={me} size={42} />
              <span className={styles.name}>{me.name}</span>
            </button>
            {open && (
              <div className={styles.menu} role="menu">
                {me.role === 'admin' && <button role="menuitem" onClick={() => navigate('/verwaltung')}>⚙️ Verwaltung</button>}
                <button role="menuitem" onClick={() => navigate('/spiele')}>🎮 Alle Spiele</button>
                <button role="menuitem" onClick={() => navigate('/album')}>📒 Sticker-Album</button>
                {install && (
                  <button role="menuitem" onClick={() => { setOpen(false); if (install === 'ios') setIosHint(true); else void promptInstall() }}>📲 Als App installieren</button>
                )}
                <button role="menuitem" onClick={async () => {
                  setOpen(false)
                  // Kinder brauchen danach ihre PIN – lieber einmal nachfragen.
                  const ok = await confirm({ title: `${me.name} abmelden?`, message: 'Zum Weiterspielen braucht man danach wieder die PIN.', confirmLabel: '👋 Abmelden' })
                  if (ok) void logout().then(() => navigate('/'))
                }}>👋 Abmelden</button>
              </div>
            )}
          </>
        ))}
      </div>
      {iosHint && <IosInstallHint onClose={() => setIosHint(false)} />}
    </header>
  )
}
