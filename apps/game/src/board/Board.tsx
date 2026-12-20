import { useTexture } from '@react-three/drei'
import { use, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SRGBColorSpace, type Mesh, type MeshBasicMaterial } from 'three'
import blessingUrl from '../../../../img/card-blessing.webp'
import wahalaUrl from '../../../../img/card-wahala.webp'
import { useGame } from '../store/game'
import { BOARD_SIZE, CORNER, DECKS, INNER, POSES } from './layout'
import { drawGround, tileAtlas, tileFaces } from './tileAtlas'

export function Board() {
  const atlas = use(tileAtlas)
  const faces = useMemo(tileFaces, [])
  // Drawn after the atlas, which loads the fonts.
  const ground = useMemo(drawGround, [atlas])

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
        <meshStandardMaterial map={ground} roughness={0.8} />
      </mesh>
      <Deck url={wahalaUrl} count="wahala" />
      <Deck url={blessingUrl} count="blessing" />
      <ActiveSpace />
    </group>
  )
}

function Deck({ url, count }: { url: string; count: 'blessing' | 'wahala' }) {
  const [x, z] = DECKS[count]
  const back = useTexture(url, (t) => void (t.colorSpace = SRGBColorSpace))
  const left = useGame((s) => s.view?.deckCounts[count] ?? 15)
  const height = 0.02 * Math.max(left, 1)
  return (
    <mesh position={[x, height / 2, z]} scale-y={height} rotation-y={Math.atan2(x, z) + Math.PI / 2} castShadow>
      <boxGeometry args={[0.95, 1, 1.48]} />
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
