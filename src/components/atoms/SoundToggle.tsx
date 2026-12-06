import { useEffect, useState } from 'react'
import { isMuted, onMutedChange, setMuted } from '../../core/sound'
import { IconButton } from './IconButton'

/** Ton an/aus – gilt für alle Spiele auf diesem Gerät. */
export function SoundToggle() {
  const [muted, setState] = useState(isMuted)
  useEffect(() => onMutedChange(setState), [])
  return (
    <IconButton label={muted ? 'Ton einschalten' : 'Ton ausschalten'} aria-pressed={muted} size="md" onClick={() => setMuted(!muted)}>
      {muted ? '🔇' : '🎵'}
    </IconButton>
  )
}
