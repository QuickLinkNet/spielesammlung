import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useApp } from '../../core/AppContext'
import { Avatar } from '../atoms/Avatar'
import './organisms.css'

interface Props {
  title?: string
  backTo?: string
  right?: ReactNode
}

export function TopBar({ title, backTo, right }: Props) {
  const navigate = useNavigate()
  const { activePlayer } = useApp()
  return (
    <header className="topbar">
      {backTo ? (
        <button className="topbar__back" onClick={() => navigate(backTo)} aria-label="Zurück">
          ⬅
        </button>
      ) : (
        <span />
      )}
      <h1 className="topbar__title">{title}</h1>
      <div className="topbar__right">
        {right ??
          (activePlayer && (
            <button className="topbar__player" onClick={() => navigate('/')} aria-label="Spieler wechseln">
              <Avatar player={activePlayer} size={44} />
              <span>{activePlayer.name}</span>
            </button>
          ))}
      </div>
    </header>
  )
}
