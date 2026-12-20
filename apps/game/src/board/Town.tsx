import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MeshStandardMaterial, type Group } from 'three'
import townUrl from '../assets/models/wedding_town.glb'
import { useGame } from '../store/game'
import { useFigurine } from './figurines'
import { Parts } from './Parts'
import { during, pop } from './opening'
import { SURFACE, join, moving, useToy } from './toy'

/** Wedding Town is 1.6 wide in Blender. This fills the middle of the board. */
const SCALE = 4.35
const moves = (n: string) => /^(glow_ring|umbrella_)/.test(n)

/** [figurine, x, z, turned away from the couple]. The first two are the couple on the stage. */
const GUESTS: [number, number, number, number][] = [
  [0, -0.085, -0.05, 0], [1, 0.085, -0.05, 0],
  [5, -0.34, 0.3, 1.1], [3, -0.42, 0.06, -1.2], [0, -0.15, 0.31, -0.9], [4, 0.14, 0.27, 1.3],
  [2, 0.2, 0.47, -1.5], [3, 0.55, 0.06, 1.2], [1, 0.42, -0.2, -1.1], [4, -0.64, 0.42, 1.6],
]
const STAGE = 0.224

/** One of the designer's figurines, small, enjoying the party. */
function Guest({ i }: { i: number }) {
  const [index, x, z, away] = GUESTS[i]!
  const model = useFigurine(index, true)
  const ref = useRef<Group>(null)
  const couple = i < 2
  const facing = couple ? (i ? -0.5 : 0.5) : Math.atan2(-x, -0.06 - z) + away
  useFrame(({ clock }) => {
    const g = ref.current!
    const { screen, beat, view } = useGame.getState()
    // The big couple of the title, or the winner, has the stage.
    const title = screen === 'begin' || (screen === 'reel' && beat === 0)
    g.visible = couple ? !title && !view?.result : !(title && z > 0.2)
    const t = clock.elapsedTime * (couple ? 1.6 : 3.6) + i * 1.7
    g.position.y = (couple ? STAGE : 0.121) + Math.abs(Math.sin(t)) * (couple ? 0.003 : 0.012)
    g.rotation.set(0, facing + Math.sin(t * 0.5) * 0.22, Math.sin(t) * (couple ? 0.015 : 0.05))
  })
  return <group ref={ref} position={[x, 0, z]} scale={(couple ? 0.36 : 0.3) / 1.75}><primitive object={model} /></group>
}

/** The wedding in the middle of the board: the same model that stands on the planet. */
export function Town() {
  const scene = useToy(townUrl)
  const town = useMemo(() => {
    const ring = moving(scene, (n) => n.startsWith('glow_ring'))
    const light = new MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffb84a', emissiveIntensity: 1, roughness: 0.3 })
    for (const p of ring.parts) p.material = light
    return {
      still: join([{ scene, only: (n) => !moves(n) && n !== '' }]).filter((p) => p.geometry.getAttribute('position').count > 0),
      ring, light,
      umbrellas: [1, 2].map((i) => moving(scene, (n) => n.startsWith(`umbrella_${i}`))),
    }
  }, [scene])
  const all = useRef<Group>(null)
  const umbrellas = useRef<(Group | null)[]>([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const up = pop(during(2.8, 4.4))
    all.current!.visible = up > 0
    all.current!.scale.setScalar(Math.max(up, 0.001) * SCALE)
    town.light.emissiveIntensity = 1.7 + 0.4 * Math.sin(t * 2.2)
    umbrellas.current.forEach((g, i) => void (g!.rotation.y = t * 0.25 * (i ? -1 : 1)))
  })

  return (
    <group ref={all}>
      <Parts parts={town.still.filter((p) => p.material === SURFACE.gold || p.material === SURFACE.matte || p.material === SURFACE.emissive)} shadows={false} />
      <Parts parts={town.still.filter((p) => p.material !== SURFACE.gold && p.material !== SURFACE.matte && p.material !== SURFACE.emissive)} />
      <group position={town.ring.at}><Parts parts={town.ring.parts} /></group>
      {town.umbrellas.map((u, i) => <group key={i} ref={(g) => void (umbrellas.current[i] = g)} position={u.at}><Parts parts={u.parts} /></group>)}
      {GUESTS.map((_, i) => <Guest key={i} i={i} />)}
    </group>
  )
}
