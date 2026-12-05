import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../core/AuthContext'
import { Avatar } from '../atoms/Avatar'
import './organisms.css'

interface Props {
  title?: string
  backTo?: string
  right?: ReactNode
}

export function TopBar({ title, backTo, right }: Props) {
  const navigate = useNavigate()
  const { me, logout } = useAuth()
  const [menu, setMenu] = useState(false)

  return (
    <header className="topbar">
      {backTo ? (
        <button className="topbar__back" onClick={() => navigate(backTo)} aria-label="Zurück">⬅</button>
      ) : (
        <span />
      )}
      <h1 className="topbar__title">{title}</h1>
      <div className="topbar__right">
        {right ??
          (me && (
            <>
              <button className="topbar__player" onClick={() => setMenu((m) => !m)} aria-label="Menü">
                <Avatar player={me} size={44} />
                <span>{me.name}</span>
              </button>
              {menu && (
                <div className="topbar__menu pop-in">
                  {me.role === 'admin' && <button onClick={() => navigate('/verwaltung')}>⚙️ Verwaltung</button>}
                  <button onClick={() => void logout().then(() => navigate('/'))}>👋 Abmelden</button>
                </div>
              )}
            </>
          ))}
      </div>
    </header>
  )
}
