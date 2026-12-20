import { Text } from '@react-three/drei'
import { BOARD } from '@marivo/engine'
import type { Tile } from '@marivo/shared'
import { Suspense } from 'react'
import antonUrl from '../assets/anton-3d.ttf'
import { NEW_BOARD } from '../app/flags'
import { useGame } from '../store/game'
import { INNER, POSES } from './layout'
import { STAGE_COLOR, colorOfTile } from './tileAtlas'

const INK = '#150a26'
const SIDES = [
  ['introduction', 'INTRODUCTION & ENGAGEMENT'], ['ceremony', 'WEDDING CEREMONY'], ['reception', 'RECEPTION'], ['honeymoon', 'HONEYMOON'],
] as const

/** Sharp text on the board. Spaces far from the piece in play show only their picture. */
export function Labels() {
  const centre = useGame(({ view, motion }) => motion?.path.at(-1) ?? view?.players.find((p) => p.id === view.turn.playerId)?.tileIndex ?? 0)
  return (
    <Suspense fallback={null}>
      {SIDES.map(([stage, title], i) => (
        <group key={stage} rotation-y={(i * Math.PI) / 2}>
          <Text font={antonUrl} fontSize={NEW_BOARD ? 0.25 : 0.36} letterSpacing={0.03} color="#ffffff" position={[0, 0.02, NEW_BOARD ? 4.57 : INNER / 2 - 0.26]} rotation-x={-Math.PI / 2} outlineWidth={0.012} outlineColor={STAGE_COLOR[stage]}>
            {title}
          </Text>
        </group>
      ))}
      {BOARD.map((tile) => {
        const away = Math.abs(((tile.index - centre + 66) % 44) - 22)
        if (tile.index % 11 !== 0 && away > 5) return null
        const pose = POSES[tile.index]!
        return (
          <group key={tile.index} position={[pose.x, 0.008, pose.z]} rotation-y={pose.rotation}>
            {pose.corner ? <Corner tile={tile} /> : <Space tile={tile} />}
          </group>
        )
      })}
    </Suspense>
  )
}

function Corner({ tile }: { tile: Tile }) {
  const start = tile.type === 'start'
  return (
    <Text font={antonUrl} fontSize={start ? 0.36 : 0.3} lineHeight={1.12} maxWidth={1.2} textAlign="center" color={INK} rotation-x={-Math.PI / 2} position-z={start ? -0.18 : 0}>
      {start ? 'START' : tile.label.toUpperCase()}
    </Text>
  )
}

/** As big as the longest word allows, in at most three lines. */
function nameSize(label: string): number {
  const word = Math.max(...label.split(' ').map((w) => w.length))
  return Math.min(0.2, 1.72 / word, label.length > 26 ? 0.135 : label.length > 14 ? 0.16 : 1)
}

function Space({ tile }: { tile: Tile }) {
  const card = tile.type === 'blessing' || tile.type === 'wahala'
  const flat = { 'rotation-x': -Math.PI / 2, maxWidth: 0.86, textAlign: 'center' } as const
  if (card) {
    return (
      <Text {...flat} font={antonUrl} fontSize={0.25} lineHeight={1.1} color={colorOfTile(tile)} position-z={-0.17}>{tile.label.toUpperCase()}</Text>
    )
  }
  return (
    <>
      <Text {...flat} font={antonUrl} fontSize={nameSize(tile.label)} lineHeight={1.12} color={INK} position-z={-0.29}>{tile.label}</Text>
      {tile.instruction && (
        <Text {...flat} font={antonUrl} fontSize={tile.instruction.length > 34 ? 0.088 : tile.instruction.length > 14 ? 0.11 : 0.15} lineHeight={1.15} color="#ffffff" position-z={0.62}>{tile.instruction}</Text>
      )}
    </>
  )
}
