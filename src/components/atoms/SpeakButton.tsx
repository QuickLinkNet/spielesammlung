import { canSpeak, speak } from '../../core/speech'
import { IconButton } from './IconButton'

/** Lautsprecher-Knopf: liest den Text vor. Unsichtbar, wenn das Gerät keine Sprachausgabe hat. */
export function SpeakButton({ text, label = 'Vorlesen' }: { text: string; label?: string }) {
  if (!canSpeak()) return null
  return <IconButton label={label} onClick={() => speak(text)}>🔊</IconButton>
}
