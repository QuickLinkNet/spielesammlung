import type { Creature } from '../config/creatures'
import { placeholderCanvas } from './placeholder'

/**
 * Bilder der Wesen – zum Austauschen einfach Dateien ablegen, kein Code nötig:
 *   art/creatures/<id>.webp|png  gemaltes Bild (freigestellt, ca. 384 px hoch)
 *   art/models/<id>.glb          3D-Modell (ersetzt das Bild in der Arena)
 * Fehlt etwas, wird ein Platzhalter gezeichnet. Dateien werden erst beim Spielen geladen.
 */
const images = import.meta.glob('./creatures/*.{webp,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const models = import.meta.glob('./models/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

const byId = (files: Record<string, string>, id: string) =>
  Object.entries(files).find(([path]) => path.split('/').pop()?.replace(/\.\w+$/, '') === id)?.[1]

export const creatureImageUrl = (id: string): string | undefined => byId(images, id)
export const creatureModelUrl = (id: string): string | undefined => byId(models, id)

const portraits = new Map<string, string>()

/** Für <img>: gemaltes Bild oder Platzhalter als Daten-URL. */
export function portraitUrl(creature: Creature): string {
  const url = creatureImageUrl(creature.id)
  if (url) return url
  let data = portraits.get(creature.id)
  if (!data) {
    data = placeholderCanvas(creature).toDataURL()
    portraits.set(creature.id, data)
  }
  return data
}
