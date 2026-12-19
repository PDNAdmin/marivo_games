import { useTexture } from '@react-three/drei'
import { use, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SRGBColorSpace, type Mesh, type MeshBasicMaterial } from 'three'
import boardUrl from '../../../../img/board.webp'
import blessingUrl from '../../../../img/card-blessing.webp'
import wahalaUrl from '../../../../img/card-wahala.webp'
import { useGame } from '../store/game'
import { BOARD_SIZE, CORNER, INNER, POSES } from './layout'
import { tileAtlas, tileFaces } from './tileAtlas'

/** The inside of the print, stage bands included, as a fraction of the picture. */
const PRINT_INNER = 972 / 1400

export function Board() {
  const atlas = use(tileAtlas)
  const faces = useMemo(tileFaces, [])
  const print = useTexture(boardUrl, (t) => {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    t.repeat.setScalar(PRINT_INNER)
    t.offset.setScalar((1 - PRINT_INNER) / 2)
  })

  return (
    <group>
      <mesh position-y={-0.11} receiveShadow castShadow>
        <boxGeometry args={[BOARD_SIZE + 0.2, 0.2, BOARD_SIZE + 0.2]} />
        <meshStandardMaterial color="#1d1440" />
      </mesh>
      <mesh geometry={faces} receiveShadow>
        <meshStandardMaterial map={atlas} roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[INNER, INNER]} />
        <meshStandardMaterial map={print} roughness={0.8} />
      </mesh>
      <Deck url={wahalaUrl} position={[2.3, 0, -2.86]} count="wahala" />
      <Deck url={blessingUrl} position={[-2.29, 0, 2.85]} count="blessing" />
      <ActiveSpace />
    </group>
  )
}

function Deck({ url, position, count }: { url: string; position: [number, number, number]; count: 'blessing' | 'wahala' }) {
  const back = useTexture(url)
  const left = useGame((s) => s.view?.deckCounts[count] ?? 15)
  const height = 0.02 * Math.max(left, 1)
  return (
    <mesh position={[position[0], height / 2, position[2]]} scale-y={height} rotation-y={Math.PI / 2} castShadow>
      <boxGeometry args={[1.35, 1, 2.1]} />
      <meshStandardMaterial attach="material-0" color="#eee" />
      <meshStandardMaterial attach="material-1" color="#eee" />
      <meshStandardMaterial attach="material-2" map={back} />
      <meshStandardMaterial attach="material-3" color="#eee" />
      <meshStandardMaterial attach="material-4" color="#eee" />
      <meshStandardMaterial attach="material-5" color="#eee" />
    </mesh>
  )
}

/** A soft pulse on the space the current player stands on. */
function ActiveSpace() {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    const { view, motion } = useGame.getState()
    const mesh = ref.current!
    const player = view?.players.find((p) => p.id === view.turn.playerId)
    mesh.visible = !!player && !motion && !view?.result
    if (!player) return
    const pose = POSES[player.tileIndex]!
    mesh.position.set(pose.x, 0.012, pose.z)
    mesh.rotation.set(-Math.PI / 2, 0, pose.rotation)
    mesh.scale.set(pose.width, CORNER, 1)
    ;(mesh.material as MeshBasicMaterial).opacity = 0.28 + 0.14 * Math.sin(clock.elapsedTime * 4)
  })
  return (
    <mesh ref={ref} visible={false}>
      <planeGeometry />
      <meshBasicMaterial color="#FFCE3A" transparent depthWrite={false} />
    </mesh>
  )
}
