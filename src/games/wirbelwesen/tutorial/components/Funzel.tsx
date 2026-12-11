import funzelUrl from '../../art/coach/funzel.webp'
import styles from './Funzel.module.css'

/**
 * Funzel – Trainerin der Übungswiese: ein kleiner Glimmling (Laternen-Wesen von den Rängen der Arena).
 * Gemaltes Bild: art/coach/funzel.webp (freigestellt). Zum Austauschen einfach die Datei ersetzen.
 * mood: happy = hüpft (Lob), talk = wippt beim Sprechen.
 */
export function Funzel({ size = 72, mood = 'talk' }: { size?: number; mood?: 'talk' | 'happy' }) {
  return (
    <img
      className={`${styles.funzel} ${styles[mood]}`}
      src={funzelUrl}
      width={size}
      height={size}
      alt="Funzel"
      draggable={false}
    />
  )
}
