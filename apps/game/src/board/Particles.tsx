import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry } from 'three'
import { DoubleSide } from 'three'
import { useGame } from '../store/game'
import { PARTY, burst, bursts } from './fx'

const MAX = 260
const dummy = new Object3D()
const tint = new Color()

/** Sparks, dust and confetti: one draw call for all of it. */
export function Particles() {
  const ref = useRef<InstancedMesh>(null)
  const shape = useMemo(() => new PlaneGeometry(0.1, 0.14), [])
  const paint = useMemo(() => new MeshBasicMaterial({ side: DoubleSide }), [])
  const bits = useMemo(() => Array.from({ length: MAX }, () => ({ life: 0, size: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0 })), [])
  const next = useRef(0)
  const party = useRef(0)

  useEffect(() => {
    const mesh = ref.current!
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    for (let i = 0; i < MAX; i++) mesh.setColorAt(i, tint.set('#fff'))
    mesh.count = MAX
  }, [])

  useFrame((_, raw) => {
    const mesh = ref.current!
    const delta = Math.min(raw, 0.05)
    const { view, busy, screen } = useGame.getState()
    if (screen === 'play' && view?.result && !busy) {
      party.current -= delta
      if (party.current <= 0) {
        party.current = 0.32
        burst({ x: (Math.random() - 0.5) * 7, y: 3.6, z: (Math.random() - 0.5) * 7 }, PARTY, 24, 1.3)
      }
    }
    for (let b = bursts.shift(); b; b = bursts.shift()) {
      for (let i = 0; i < b.count; i++) {
        const n = next.current
        next.current = (n + 1) % MAX
        const a = Math.random() * Math.PI * 2
        const out = (0.5 + Math.random()) * b.power
        Object.assign(bits[n]!, { life: 0.8 + Math.random() * 0.7 * b.power, size: 0.5 + Math.random() * 0.8, x: b.x, y: b.y, z: b.z, vx: Math.cos(a) * out, vz: Math.sin(a) * out, vy: (1.4 + Math.random() * 2.2) * b.power, spin: Math.random() * 9 })
        mesh.setColorAt(n, tint.set(b.colors[i % b.colors.length]!))
        mesh.instanceColor!.needsUpdate = true
      }
    }
    let alive = false
    bits.forEach((p, i) => {
      if (p.life > 0) {
        alive = true
        p.life -= delta
        p.vy -= 4.2 * delta
        p.x += p.vx * delta
        p.y = Math.max(0.03, p.y + p.vy * delta)
        p.z += p.vz * delta
        dummy.position.set(p.x, p.y, p.z)
        dummy.rotation.set(p.spin + p.life * 7, p.spin * 2 + p.life * 5, 0)
        dummy.scale.setScalar(p.size * Math.min(1, Math.max(0, p.life * 3)))
      } else dummy.scale.setScalar(0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.visible = alive
    mesh.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[shape, paint, MAX]} frustumCulled={false} />
}
