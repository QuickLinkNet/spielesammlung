import { Button } from '../atoms/Button'
import { Modal } from '../molecules/Modal'

/** iPad/iPhone können nicht per Knopf installieren – so geht es von Hand. */
export function IosInstallHint({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="📲 Spielewelt als App" onClose={onClose}>
      <ol style={{ fontSize: '1.1rem', lineHeight: 1.6, paddingLeft: 22 }}>
        <li>Oben in Safari auf <b>Teilen</b> tippen (Quadrat mit Pfeil ⬆️).</li>
        <li><b>„Zum Home-Bildschirm“</b> wählen.</li>
        <li><b>Hinzufügen</b> – fertig! Die Spielewelt startet dann wie eine App, ohne Adressleiste.</li>
      </ol>
      <Button onClick={onClose}>Alles klar</Button>
    </Modal>
  )
}
