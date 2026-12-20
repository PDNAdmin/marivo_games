import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { BufferGeometry, Group } from 'three'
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
  const shapes = useMemo(() => ({ dowry: gifts(), ring: ring(), globe: globe() }), [])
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
    // To the right of the piece, as the camera sees it
    g.position.set(x * 0.8 + Math.cos(rotation) * 1.5, hero === 'ring' ? Math.max(0, 3.2 * (1 - Math.min(1, t / 0.4)) ** 2) + 0.1 : 0.02, z * 0.8 - Math.sin(rotation) * 1.5)
    g.scale.setScalar(up * bounce * 1.15)
    turn.current!.rotation.y = t * (hero === 'globe' ? Math.max(0.4, 7 - t * 4) : hero === 'dowry' ? 0.5 : 1.4)
  })
  if (!hero) return null
  return (
    <group ref={ref} scale={0}>
      <group ref={turn}>
        {hero === 'jollof' ? <Parts parts={jollof} /> : <mesh geometry={shapes[hero]} material={clay} castShadow />}
      </group>
    </group>
  )
}
