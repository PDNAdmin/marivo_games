import type { PlayerState } from '@marivo/shared'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3, type Group } from 'three'
import { useGame } from '../store/game'
import { colorOf } from '../ui/names'
import { seatPosition, tokenPositions } from './layout'

const SKIN = ['#6B3F26', '#8A5433', '#5A331E', '#7A4A2B']
const a = new Vector3()
const b = new Vector3()

/** A simple wedding guest: robe, head and a gele or cap. Proper avatars come in M6. */
export function Token({ player, seat }: { player: PlayerState; seat: number }) {
  const ref = useRef<Group>(null)
  const color = colorOf(player)
  const gele = seat % 2 === 0

  useEffect(() => {
    tokenPositions.set(player.id, new Vector3())
    return () => void tokenPositions.delete(player.id)
  }, [player.id])

  useFrame(({ clock }, delta) => {
    const g = ref.current!
    const { motion, view } = useGame.getState()
    const me = view?.players[seat]
    if (!me) return
    if (motion?.playerId === me.id) {
      const t = Math.max(0, (performance.now() - motion.startedAt) / motion.stepMs)
      const i = Math.min(Math.floor(t), motion.path.length - 1)
      const f = Math.min(t - i, 1)
      seatPosition(i === 0 ? motion.from : motion.path[i - 1]!, seat, a)
      seatPosition(motion.path[i]!, seat, b)
      g.position.lerpVectors(a, b, f)
      g.position.y = Math.sin(f * Math.PI) * (motion.how === 'walk' ? 0.45 : 2.6)
    } else {
      seatPosition(me.tileIndex, seat, g.position)
      if (view.turn.playerId === me.id && !view.result) g.position.y = Math.abs(Math.sin(clock.elapsedTime * 3)) * 0.08
    }
    tokenPositions.get(me.id)?.copy(g.position)
    // Face away from the middle, towards the camera.
    g.rotation.y = Math.atan2(g.position.x, g.position.z)
    const scale = me.status === 'out' ? 0 : 1
    g.scale.setScalar(g.scale.x + (scale - g.scale.x) * Math.min(1, delta * 4))
    g.visible = g.scale.x > 0.02
  })

  return (
    <group ref={ref}>
      <mesh position-y={0.3} castShadow>
        <cylinderGeometry args={[0.09, 0.21, 0.6, 20]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position-y={0.71} castShadow>
        <sphereGeometry args={[0.14, 20, 16]} />
        <meshStandardMaterial color={SKIN[seat % SKIN.length]} roughness={0.7} />
      </mesh>
      {gele ? (
        <mesh position={[0, 0.83, -0.02]} rotation={[-0.35, 0, 0.12]} scale={[1.25, 0.7, 1]} castShadow>
          <torusGeometry args={[0.12, 0.075, 10, 20]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
        </mesh>
      ) : (
        <mesh position={[0.02, 0.85, 0]} rotation-z={-0.18} castShadow>
          <cylinderGeometry args={[0.12, 0.135, 0.13, 20]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      )}
    </group>
  )
}
