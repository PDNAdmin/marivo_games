import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MeshStandardMaterial, type Group } from 'three'
import townUrl from '../assets/models/wedding_town.glb'
import { Parts } from './Parts'
import { during, pop } from './opening'
import { join, moving, useToy } from './toy'

/** Wedding Town is 1.6 wide in Blender. This fills the middle of the board. */
const SCALE = 4.35
const moves = (n: string) => /^(glow_ring|umbrella_|guest_)/.test(n)

/** The wedding in the middle of the board: the same model that stands on the planet. */
export function Town() {
  const scene = useToy(townUrl)
  const town = useMemo(() => {
    const ring = moving(scene, (n) => n.startsWith('glow_ring'))
    const light = new MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffab3d', emissiveIntensity: 1, roughness: 0.3 })
    for (const p of ring.parts) p.material = light
    return {
      still: join([{ scene, only: (n) => !moves(n) && n !== '' }]).filter((p) => p.geometry.getAttribute('position').count > 0),
      ring, light,
      umbrellas: [1, 2].map((i) => moving(scene, (n) => n.startsWith(`umbrella_${i}`))),
      guests: [1, 2, 3, 4, 5, 6].map((i) => moving(scene, (n) => n.startsWith(`guest_${i}`))),
    }
  }, [scene])
  const all = useRef<Group>(null)
  const umbrellas = useRef<(Group | null)[]>([])
  const guests = useRef<(Group | null)[]>([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const up = pop(during(2.8, 4.4))
    all.current!.visible = up > 0
    all.current!.scale.setScalar(Math.max(up, 0.001) * SCALE)
    town.light.emissiveIntensity = 1.1 + 0.35 * Math.sin(t * 2.2)
    umbrellas.current.forEach((g, i) => void (g!.rotation.y = t * 0.25 * (i ? -1 : 1)))
    guests.current.forEach((g, i) => {
      // The couple sways gently, the guests dance.
      const beat = t * (i < 2 ? 2.2 : 4.4) + i * 1.3
      g!.position.y = town.guests[i]!.at.y + Math.abs(Math.sin(beat)) * (i < 2 ? 0.006 : 0.018)
      g!.rotation.y = Math.sin(beat * 0.5) * 0.35
    })
  })

  return (
    <group ref={all}>
      <Parts parts={town.still} />
      <group position={town.ring.at}><Parts parts={town.ring.parts} /></group>
      {town.umbrellas.map((u, i) => <group key={i} ref={(g) => void (umbrellas.current[i] = g)} position={u.at}><Parts parts={u.parts} /></group>)}
      {town.guests.map((u, i) => <group key={i} ref={(g) => void (guests.current[i] = g)} position={u.at}><Parts parts={u.parts} /></group>)}
    </group>
  )
}
