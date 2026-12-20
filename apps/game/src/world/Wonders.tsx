import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Group, Mesh, MeshBasicMaterial, Quaternion, Vector3, type BufferGeometry } from 'three'
import { Kit, clay, glow } from '../board/kit'

/** Small surprises on the planet: fish jump where you tap the sea, flowers pop where you tap the land, birds cross the sky. */
export const wonders = {
  fish: [] as { at: Vector3; up: Vector3; side: Vector3; t: number }[],
  flowers: [] as { at: Vector3; up: Vector3; t: number }[],
  birds: [] as { at: Vector3; t: number }[],
}
const FISH = 3
const FLOWERS = 7
const BIRDS = 5
const LIFE = { fish: 1.6, flowers: 1.8, birds: 4.5 }

function fishShape(color: string): BufferGeometry {
  const k = new Kit()
  k.ball(0.32, color, { at: [0, 0, 0], scale: [0.62, 0.9, 1.5] })
  k.cone(0.28, 0.36, color, { at: [0, 0, -0.62], turn: [-Math.PI / 2, 0, 0], scale: [0.25, 1, 1] }, 4)
  k.ball(0.06, '#1d1033', { at: [0.16, 0.08, 0.3] }).ball(0.06, '#1d1033', { at: [-0.16, 0.08, 0.3] })
  return k.build()
}
function flowerShape(color: string): BufferGeometry {
  const k = new Kit()
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    k.ball(0.16, color, { at: [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], scale: [1, 0.45, 1] })
  }
  k.ball(0.11, '#FFCE3A', { at: [0, 0.05, 0] })
  return k.build()
}
function birdShape(): { body: BufferGeometry; wing: BufferGeometry } {
  const body = new Kit().ball(0.12, '#FFFFFF', { scale: [1, 1.3, 1] }).build()
  const wing = new Kit().box(0.62, 0.09, 0.04, '#FFFFFF', { at: [0.31, 0, 0] }).box(0.3, 0.07, 0.04, '#FFFFFF', { at: [0.66, -0.06, 0], turn: [0, 0, -0.5] }).build()
  return { body, wing }
}

const up = new Vector3(0, 1, 0)
const q = new Quaternion()
const v = new Vector3()

/** Inside the turning globe: fish and flowers, which stay where they were tapped. */
export function GlobeWonders() {
  const shapes = useMemo(() => ({ fish: [fishShape('#FF8A3D'), fishShape('#FFCE3A'), fishShape('#3FC2F3')], flower: [flowerShape('#FF7FBF'), flowerShape('#FFFFFF'), flowerShape('#B18CFF')] }), [])
  const splash = useMemo(() => new MeshBasicMaterial({ color: '#E9FBFF', transparent: true, depthWrite: false, toneMapped: false }), [])
  const fish = useRef<(Group | null)[]>([])
  const rings = useRef<(Mesh | null)[]>([])
  const flowers = useRef<(Group | null)[]>([])
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    for (const list of [wonders.fish, wonders.flowers]) for (const w of list) w.t += dt
    wonders.fish = wonders.fish.filter((w) => w.t < LIFE.fish)
    wonders.flowers = wonders.flowers.filter((w) => w.t < LIFE.flowers)
    fish.current.forEach((g, i) => {
      const w = wonders.fish[Math.floor(i / FISH)]
      const ring = rings.current[i]
      if (!g || !ring) return
      g.visible = ring.visible = !!w && i % FISH < FISH
      if (!w) return
      // Each fish leaps out in an arc, a little later and to a different side
      const n = i % FISH
      const t = Math.max(0, w.t - n * 0.18) / 1.1
      const side = (n - 1) * 1.4
      const along = (t - 0.5) * 4.2
      const height = Math.max(-0.6, 4.4 * t * (1 - t) * 4 * 0.5)
      g.position.copy(w.at).addScaledVector(w.up, height - 0.2).addScaledVector(w.side, along).addScaledVector(v.copy(w.up).cross(w.side).normalize(), side)
      // Face along the arc
      const climb = (1 - 2 * t) * 2.2
      q.setFromUnitVectors(new Vector3(0, 0, 1), v.copy(w.side).multiplyScalar(2.6).addScaledVector(w.up, climb).normalize())
      g.quaternion.copy(q)
      g.visible = t > 0 && t < 1
      g.scale.setScalar(2.6)
      ring.position.copy(w.at).addScaledVector(w.up, 0.04)
      ring.quaternion.setFromUnitVectors(up, w.up)
      ring.scale.setScalar(1 + w.t * 4)
      ring.visible = n === 0
      ;(ring.material as MeshBasicMaterial).opacity = Math.max(0, 0.9 - w.t * 0.6)
    })
    flowers.current.forEach((g, i) => {
      const w = wonders.flowers[Math.floor(i / FLOWERS)]
      if (!g) return
      g.visible = !!w
      if (!w) return
      const a = (i / FLOWERS) * Math.PI * 2
      const grow = Math.min(1, w.t * 4) * (w.t > LIFE.flowers - 0.4 ? (LIFE.flowers - w.t) / 0.4 : 1)
      v.set(Math.cos(a), 0, Math.sin(a))
      q.setFromUnitVectors(up, w.up)
      g.quaternion.copy(q)
      g.position.copy(w.at).add(v.applyQuaternion(q).multiplyScalar(0.5 + w.t * 1.2)).addScaledVector(w.up, 0.2 + Math.sin(Math.min(1, w.t * 1.6) * Math.PI) * 1.8)
      g.rotation.y += dt * 3
      g.scale.setScalar(Math.max(0.001, grow * 2.8))
    })
  })
  return (
    <group>
      {Array.from({ length: FISH * 2 }, (_, i) => (
        <group key={`f${i}`} ref={(g) => void (fish.current[i] = g)} visible={false}><mesh geometry={shapes.fish[i % 3]} material={clay} /></group>
      ))}
      {Array.from({ length: FISH * 2 }, (_, i) => (
        <mesh key={`r${i}`} ref={(m) => void (rings.current[i] = m)} visible={false} material={splash} rotation-x={-Math.PI / 2}><ringGeometry args={[0.5, 0.7, 32]} /></mesh>
      ))}
      {Array.from({ length: FLOWERS * 2 }, (_, i) => (
        <group key={`p${i}`} ref={(g) => void (flowers.current[i] = g)} visible={false}><mesh geometry={shapes.flower[i % 3]} material={clay} /></group>
      ))}
    </group>
  )
}

/** In the sky in front of the globe: a small flock crossing where the sky was tapped. */
export function Birds() {
  const shape = useMemo(birdShape, [])
  const birds = useRef<(Group | null)[]>([])
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    for (const w of wonders.birds) w.t += dt
    wonders.birds = wonders.birds.filter((w) => w.t < LIFE.birds)
    const w = wonders.birds.at(-1)
    birds.current.forEach((g, i) => {
      if (!g) return
      g.visible = !!w
      if (!w) return
      // A V shape, flying left to right and a little upwards
      const row = Math.ceil(i / 2)
      const side = i === 0 ? 0 : i % 2 ? 1 : -1
      g.position.set(w.at.x - 2 + w.t * 4.5 - row * 0.9, w.at.y + w.t * 0.6 + side * row * 0.7, w.at.z - row * 0.3)
      // Seen from the front: a V that opens and closes
      g.rotation.set(0, 0, -0.15)
      const flap = 0.35 + Math.sin(w.t * 12 + i) * 0.45
      const [left, right] = g.children.slice(1)
      left!.rotation.z = flap
      right!.rotation.z = Math.PI - flap
      g.scale.setScalar(Math.min(1, w.t * 2, (LIFE.birds - w.t) * 2) * 1.15)
    })
  })
  return (
    <group>
      {Array.from({ length: BIRDS }, (_, i) => (
        <group key={i} ref={(g) => void (birds.current[i] = g)} visible={false}>
          <mesh geometry={shape.body} material={glow} />
          <mesh geometry={shape.wing} material={glow} />
          <mesh geometry={shape.wing} material={glow} />
        </group>
      ))}
    </group>
  )
}
