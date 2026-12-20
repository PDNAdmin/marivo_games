import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { use, useMemo } from 'react'
import { MeshStandardMaterial, SRGBColorSpace, type BufferGeometry, type Mesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import blessingUrl from '../../../../img/card-blessing.webp'
import wahalaUrl from '../../../../img/card-wahala.webp'
import ringUrl from '../assets/models/board_ring.glb'
import { useGame } from '../store/game'
import { ActiveSpace } from './Board'
import { DECKS, STAGES } from './layout'
import { Parts } from './Parts'
import { STAGE_COLOR, atlasUv, tileAtlas } from './tileAtlas'
import { join, named, plain, useToy } from './toy'

const ZONES = ['zone_pink', 'zone_blue', 'zone_green', 'zone_orange']

/** The board made in Blender. Pictures come from the atlas, so board.json stays the only source of content. */
export function RingBoard() {
  const scene = useToy(ringUrl)
  const atlas = use(tileAtlas)
  const board = useMemo(() => {
    const tiles: BufferGeometry[] = []
    const strips: BufferGeometry[][] = [[], [], [], []]
    scene.updateMatrixWorld(true)
    scene.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh) return
      const tile = /^tile_(\d\d)$/.exec(mesh.name)
      const zone = ZONES.findIndex((z) => named(mesh, (n) => n === z))
      if (tile) {
        const g = plain(mesh.geometry, mesh.matrixWorld, 0, true)
        const uv = g.getAttribute('uv')
        for (let i = 0; i < uv.count; i++) {
          const [u, v] = atlasUv(Number(tile[1]), uv.getX(i), 1 - uv.getY(i))
          uv.setXY(i, u, v)
        }
        tiles.push(g)
      } else if (zone >= 0) strips[zone]!.push(plain(mesh.geometry, mesh.matrixWorld))
    })
    return {
      base: join([{ scene, only: (n) => n.startsWith('board_ring') || n.startsWith('deck_') }]),
      tiles: mergeGeometries(tiles),
      strips: strips.map((list, i) => ({
        geometry: mergeGeometries(list),
        material: new MeshStandardMaterial({ color: STAGE_COLOR[STAGES[i]!], emissive: STAGE_COLOR[STAGES[i]!], emissiveIntensity: 0.25, roughness: 0.4 }),
      })),
    }
  }, [scene])

  // The stage being played glows.
  useFrame(({ clock }, delta) => {
    const { view, screen } = useGame.getState()
    const tile = view?.players.find((p) => p.id === view.turn.playerId)?.tileIndex ?? 0
    const now = screen === 'play' ? Math.floor(tile / 11) : -1
    board.strips.forEach(({ material }, i) => {
      const to = i === now ? 0.62 + 0.14 * Math.sin(clock.elapsedTime * 3) : 0.22
      material.emissiveIntensity += (to - material.emissiveIntensity) * Math.min(1, delta * 4)
    })
  })

  return (
    <group>
      <Parts parts={board.base} />
      <mesh geometry={board.tiles} receiveShadow castShadow>
        <meshStandardMaterial map={atlas} vertexColors roughness={0.55} />
      </mesh>
      <Parts parts={board.strips} />
      <CardBack url={blessingUrl} at={DECKS.blessing} turn={0} />
      <CardBack url={wahalaUrl} at={DECKS.wahala} turn={Math.PI} />
      <ActiveSpace />
    </group>
  )
}

function CardBack({ url, at: [x, z], turn }: { url: string; at: readonly [number, number]; turn: number }) {
  const map = useTexture(url, (t) => {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    t.repeat.setScalar(0.92)
    t.offset.setScalar(0.04)
  })
  return (
    <mesh position={[x, 0.318, z]} rotation={[-Math.PI / 2, 0, turn]} receiveShadow>
      <planeGeometry args={[0.94, 1.4]} />
      <meshStandardMaterial map={map} roughness={0.45} />
    </mesh>
  )
}
