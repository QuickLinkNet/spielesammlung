import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from '../../../core/types'
import type { PlayerResult } from '../../../core/types'
import { IslandPlay } from '../components/IslandPlay'
import type { ToolId } from '../model/catalog'
import { placeAt } from '../model/island'
import { saveIsland } from '../model/memory'
import type { SavedIsland } from '../model/memory'
import { residents } from '../model/residents'

interface Props {
  me: User
  island: SavedIsland
  onFinish: (results: PlayerResult[], effort?: number) => void
  onBack: () => void
}

/** Eigene Insel am eigenen Gerät – wird nach jedem Bauen gespeichert und bleibt für das nächste Mal. */
export function SoloIsland({ me, island, onFinish, onBack }: Props) {
  const [tiles, setTiles] = useState(island.tiles)
  const builds = useRef(0)

  useEffect(() => { saveIsland(me.id, { id: island.id, tiles }) }, [me.id, island.id, tiles])

  const place = useCallback((index: number, tool: ToolId) => {
    builds.current++
    setTiles((t) => placeAt(t, index, tool))
  }, [])

  // Beim Verlassen zählt die Runde in der Statistik (nur wenn gebaut wurde): Punkte = Tiere.
  const back = () => {
    if (builds.current > 0) onFinish([{ userId: me.id, score: residents(tiles).length, won: true }])
    onBack()
  }

  return <IslandPlay tiles={tiles} me={me} islandKey={island.id} title={`🏝️ ${me.name}s Insel`} onPlace={place} onBack={back} />
}
