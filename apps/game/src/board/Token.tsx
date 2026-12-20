import type { PlayerState } from '@marivo/shared'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3, type Group } from 'three'
import { play } from '../audio/sound'
import { useGame } from '../store/game'
import { burst } from './fx'
import { Piece } from './Piece'
import { seatPosition, tokenPositions } from './layout'

const a = new Vector3()
const b = new Vector3()

export function Token({ player, seat }: { player: PlayerState; seat: number }) {
  const ref = useRef<Group>(null)
  const body = useRef<Group>(null)
  const step = useRef(-1)
  const heading = useRef<number | null>(null)

  useEffect(() => {
    tokenPositions.set(player.id, new Vector3())
    return () => void tokenPositions.delete(player.id)
  }, [player.id])

  useFrame(({ clock }, delta) => {
    const g = ref.current!
    const { motion, view } = useGame.getState()
    const me = view?.players[seat]
    if (!me) return
    let squash = 0
    let tilt = 0
    let big = 1
    heading.current = null
    if (motion?.playerId === me.id) {
      const t = Math.max(0, (performance.now() - motion.startedAt) / motion.stepMs)
      const i = Math.min(Math.floor(t), motion.path.length - 1)
      const f = Math.min(t - i, 1)
      seatPosition(i === 0 ? motion.from : motion.path[i - 1]!, seat, a)
      seatPosition(motion.path[i]!, seat, b)
      g.position.lerpVectors(a, b, f)
      g.position.y = Math.sin(f * Math.PI) * (motion.how === 'walk' ? 0.45 : 2.6)
      if (a.distanceToSquared(b) > 0.01) heading.current = Math.atan2(b.x - a.x, b.z - a.z)
      // Flat on landing, tall in the air
      squash = Math.sin(f * Math.PI) * 0.12 - Math.max(0, 1 - f * 5) * 0.16
      if (step.current !== i) {
        step.current = i
        play('hop')
        if (motion.how === 'walk') useGame.setState({ count: { n: i + 1, of: motion.path.length } })
        burst(a, ['#FFF3D6', '#E9D3A6'], 3, 0.45)
      }
    } else if (view.result?.winnerId === me.id && !useGame.getState().busy) {
      // The winner dances on the stage in the middle.
      const t = clock.elapsedTime
      a.set(0, 0.98 + Math.abs(Math.sin(t * 4.2)) * 0.22, 0.1)
      g.position.lerp(a, Math.min(1, delta * 4))
      tilt = Math.sin(t * 4.2) * 0.2
      squash = Math.sin(t * 8.4) * 0.06
      // The couple under the arch takes over from the piece
      big = 0
    } else {
      step.current = -1
      seatPosition(me.tileIndex, seat, g.position)
      if (view.turn.playerId === me.id && !view.result) g.position.y = Math.abs(Math.sin(clock.elapsedTime * 3)) * 0.08
    }
    tokenPositions.get(me.id)?.copy(g.position)
    const scale = me.status === 'out' ? 0 : big
    body.current!.scale.set(1 - squash * 0.6, 1 + squash, 1)
    body.current!.rotation.z = tilt
    g.scale.setScalar(g.scale.x + (scale - g.scale.x) * Math.min(1, delta * 4))
    g.visible = g.scale.x > 0.02
  })

  return (
    <group ref={ref}>
      <group ref={body}><Piece index={Number(player.avatarId)} heading={heading} /></group>
    </group>
  )
}
