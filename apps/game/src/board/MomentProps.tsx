import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { BufferGeometry, Group, Mesh, MeshBasicMaterial } from 'three'
import { useFigurine } from './figurines'
import { burst } from './fx'
import potUrl from '../assets/models/jollof_pot.glb'
import { heroOf } from '../data/moments'
import { useGame } from '../store/game'
import { Kit, clay } from './kit'
import { POSES } from './layout'
import { Parts } from './Parts'
import { join, useToy } from './toy'

const GOLD = '#F2BC3D'

function gifts(): BufferGeometry {
  const k = new Kit()
  const box = (w: number, h: number, x: number, y: number, z: number, c: string, r: string, turn: number) =>
    k.group({ at: [x, y, z], turn: [0, turn, 0] }, () => {
      k.box(w, h, w, c, { at: [0, h / 2, 0] }).box(w * 1.04, h * 1.02, w * 0.18, r, { at: [0, h / 2, 0] }).box(w * 0.18, h * 1.02, w * 1.04, r, { at: [0, h / 2, 0] })
      k.ball(w * 0.11, r, { at: [-w * 0.1, h * 1.08, 0] }).ball(w * 0.11, r, { at: [w * 0.1, h * 1.08, 0] })
    })
  box(0.9, 0.55, 0, 0, 0, '#E23C9A', GOLD, 0.2)
  box(0.66, 0.45, 0.06, 0.55, 0, '#00506B', GOLD, 0.7)
  box(0.42, 0.36, -0.02, 1, 0, '#FFCE3A', '#D63E43', 0.1)
  box(0.5, 0.4, 0.82, 0, 0.2, '#3FB4E8', '#FFF8EC', 0.5)
  box(0.46, 0.5, -0.8, 0, 0.12, '#5DBB63', GOLD, -0.4)
  return k.build()
}
function ring(): BufferGeometry {
  const k = new Kit().ring(0.62, 0.1, GOLD, { at: [0, 0.75, 0] })
  k.cylinder(0.24, 0.1, 0.2, GOLD, { at: [0, 1.48, 0] }, 8).gem(0.34, '#E4F6FF', { at: [0, 1.74, 0], scale: [1, 0.8, 1] })
  return k.build()
}
function cake(): BufferGeometry {
  const k = new Kit()
  k.cylinder(0.82, 0.82, 0.08, GOLD, { at: [0, 0.04, 0] }, 28)
  for (const [r, h, y] of [[0.62, 0.42, 0.08], [0.46, 0.36, 0.5], [0.3, 0.32, 0.86]] as const) {
    k.cylinder(r, r, h, '#FFF8EC', { at: [0, y + h / 2, 0] }, 28).ring(r, 0.035, '#F7A8C8', { at: [0, y + h, 0], turn: [Math.PI / 2, 0, 0] })
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + r; k.ball(0.06, '#E23C9A', { at: [Math.cos(a) * r, y + h * 0.55, Math.sin(a) * r] }) }
  }
  k.ball(0.09, '#E23C9A', { at: [-0.06, 1.24, 0] }).ball(0.09, '#FFCE3A', { at: [0.08, 1.22, 0.04] }).cone(0.08, 0.16, '#5DBB63', { at: [0, 1.32, -0.06] }, 6)
  return k.build()
}
function knife(): BufferGeometry {
  return new Kit().box(0.07, 0.8, 0.02, '#E8EEF6', { at: [0, 0.4, 0] }).box(0.1, 0.34, 0.06, GOLD, { at: [0, 0.97, 0] }).ring(0.06, 0.02, '#E23C9A', { at: [0, 1.16, 0] }).build()
}
function floor(): BufferGeometry {
  const k = new Kit().cylinder(1.05, 1.1, 0.08, '#3A2573', { at: [0, 0.04, 0] }, 32).ring(1.02, 0.04, GOLD, { at: [0, 0.09, 0], turn: [Math.PI / 2, 0, 0] })
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.ball(0.06, '#FFE9A8', { at: [Math.cos(a) * 0.86, 0.1, Math.sin(a) * 0.86] }) }
  return k.build()
}
function globe(): BufferGeometry {
  const k = new Kit().ball(0.72, '#1E7FB5', { at: [0, 1, 0] })
  const land: [number, number, number][] = [[0.1, 0.1, 0.34], [1.3, 0.5, 0.36], [2.5, -0.2, 0.3], [3.6, 0.45, 0.32], [4.6, -0.3, 0.34], [5.5, 0.3, 0.26]]
  for (const [a, b, r] of land) k.rock(r, '#5DBB63', { at: [Math.sin(a) * Math.cos(b) * 0.5, 1 + Math.sin(b) * 0.5, Math.cos(a) * Math.cos(b) * 0.5] })
  k.cone(0.07, 0.34, '#D63E43', { at: [0.18, 1.86, 0.1], turn: [Math.PI, 0, 0] }).ball(0.13, '#D63E43', { at: [0.18, 2.06, 0.1] })
  k.ring(0.86, 0.035, GOLD, { at: [0, 1, 0] }).cylinder(0.1, 0.36, 0.14, GOLD, { at: [0, 0.07, 0] })
  return k.build()
}

/** The set piece that pops up beside the piece on the four hero spaces. */
export function MomentProps() {
  const shapes = useMemo(() => ({ dowry: gifts(), ring: ring(), globe: globe(), cake: cake(), knife: knife(), floor: floor() }), [])
  const groom = useFigurine(0, true)
  const bride = useFigurine(1, true)
  const knifeRef = useRef<Group>(null)
  const dancers = useRef<Group>(null)
  const steam = useRef<Group>(null)
  const rain = useRef(0)
  const pot = useToy(potUrl)
  const jollof = useMemo(() => join([{ scene: pot }]), [pot])
  const moment = useGame((s) => s.moment)
  const last = useRef<{ id: number; tile: number; at: number }>({ id: -1, tile: 0, at: 0 })
  const ref = useRef<Group>(null)
  const turn = useRef<Group>(null)
  const hero = moment && heroOf(moment.tile)

  useFrame(({ clock }) => {
    const g = ref.current
    if (!g || !moment) return
    if (last.current.id !== moment.id) last.current = { id: moment.id, tile: moment.tile, at: clock.elapsedTime }
    const t = clock.elapsedTime - last.current.at
    const { x, z, rotation } = POSES[moment.tile]!
    const up = Math.min(1, t / 0.35)
    const bounce = 1 + Math.sin(up * Math.PI) * 0.25
    // In front of the piece, towards the middle, a little to the right: in view on a tall phone too
    g.position.set(x * 0.7 + Math.cos(rotation) * 1, hero === 'ring' ? Math.max(0, 3.2 * (1 - Math.min(1, t / 0.4)) ** 2) + 0.1 : 0.02, z * 0.7 - Math.sin(rotation) * 1)
    g.scale.setScalar(up * bounce * 1.15)
    turn.current!.rotation.y = hero === 'cake' ? 0.4 : hero === 'dance' ? 0 : t * (hero === 'globe' ? Math.max(0.4, 7 - t * 4) : hero === 'dowry' ? 0.5 : 1.4)
    // The knife goes down through the cake, twice
    if (knifeRef.current) knifeRef.current.position.y = 1.3 - Math.max(0, Math.sin(Math.min(t, 2.6) * 2.4)) * 0.75
    // The couple turn round each other
    if (dancers.current) {
      dancers.current.rotation.y = t * 2.2
      dancers.current.position.y = 0.08 + Math.abs(Math.sin(t * 6)) * 0.05
    }
    // Steam over the jollof
    steam.current?.children.forEach((puff, i) => {
      const k = (t * 0.6 + i / 5) % 1
      puff.position.set(Math.sin(i * 2.4 + t) * 0.25, 1.1 + k * 1.6, Math.cos(i * 1.7) * 0.2)
      puff.scale.setScalar(0.12 + k * 0.28)
      ;((puff as Mesh).material as MeshBasicMaterial).opacity = 0.55 * (1 - k)
    })
    // Blessing tokens and confetti over the dance, and sparkles round the ring: never money
    rain.current -= 1 / 60
    if ((hero === 'dance' || hero === 'ring') && rain.current <= 0 && t < 2.6) {
      rain.current = hero === 'dance' ? 0.16 : 0.32
      burst({ x: g.position.x, y: hero === 'dance' ? 3 : 2, z: g.position.z }, hero === 'dance' ? ['#FFCE3A', '#FF7FBF', '#FFE9A8'] : ['#FFFFFF', '#E4F6FF', '#FFE9A8'], 8, 0.5)
    }
  })
  if (!hero) return null
  return (
    <group ref={ref} scale={0}>
      <group ref={turn}>
        {hero === 'jollof' ? <Parts parts={jollof} />
          : hero === 'dance' ? (
            <>
              <mesh geometry={shapes.floor} material={clay} />
              <group ref={dancers}>
                <primitive object={groom} position={[-0.32, 0, 0]} rotation-y={Math.PI / 2} scale={0.55} />
                <primitive object={bride} position={[0.32, 0, 0]} rotation-y={-Math.PI / 2} scale={0.55} />
              </group>
            </>
          ) : hero === 'cake' ? (
            <>
              <mesh geometry={shapes.cake} material={clay} castShadow />
              <group ref={knifeRef} position={[0.12, 1.3, 0.3]} rotation-z={-0.2}><mesh geometry={shapes.knife} material={clay} /></group>
            </>
          ) : <mesh geometry={shapes[hero]} material={clay} castShadow />}
        {hero === 'jollof' && (
          <group ref={steam}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#FFFFFF" transparent depthWrite={false} /></mesh>)}</group>
        )}
      </group>
    </group>
  )
}
