import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { BufferGeometry, Group } from 'three'
import { useGame } from '../store/game'
import { glow, thinLine, toon } from './kit'
import { STAGES } from './layout'
import { during, pop } from './opening'
import { FLOOR, buildWorld } from './worldModels'

/** A small Nigerian wedding in the middle of the board, one quarter for each side. */
export function World() {
  const models = useMemo(buildWorld, [])
  const zones = useRef<(Group | null)[]>([])
  const middle = useRef<Group>(null)
  const rings = useRef<Group>(null)
  const dancers = useRef<Group>(null)
  const plane = useRef<Group>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const picking = useGame.getState().screen === 'pick'

    zones.current.forEach((zone, i) => {
      const up = pop(during(3 + i * 0.6, 4.1 + i * 0.6))
      const wide = 0.6 + 0.4 * Math.min(up, 1)
      zone!.visible = up > 0
      zone!.scale.set(wide, Math.max(up, 0.001), wide)
    })
    const stage = pop(during(2.6, 3.8))
    middle.current!.visible = stage > 0
    middle.current!.scale.setScalar(Math.max(stage, 0.001))

    const shown = pop(during(5.4, 6.6))
    rings.current!.visible = shown > 0 && !picking
    rings.current!.scale.setScalar(Math.max(shown, 0.001) * 1.15)
    rings.current!.rotation.y = t * 0.7 + (1 - during(5.4, 7.4)) ** 2 * 9
    rings.current!.position.y = 1.5 + Math.sin(t * 1.6) * 0.06

    dancers.current!.rotation.y = t * 1.1
    dancers.current!.position.y = 0.21 + Math.abs(Math.sin(t * 4)) * 0.05

    const a = t * 0.35
    plane.current!.visible = during(6, 6.1) === 1 && !picking
    plane.current!.position.set(Math.sin(a) * 3.1, 2.4 + Math.sin(t * 0.9) * 0.15, Math.cos(a) * 3.1)
    plane.current!.rotation.set(0, a + Math.PI / 2, -0.25)

    glow.color.setScalar(0.88 + 0.12 * Math.sin(t * 3))
  })

  return (
    <group>
      {models.zones.map((shape, i) => (
        <group key={STAGES[i]} ref={(g) => void (zones.current[i] = g)} rotation-y={(i * Math.PI) / 2}>
          <Model shape={shape} />
          {STAGES[i] === 'reception' && (
            <group ref={dancers} position={[FLOOR.x, 0.21, FLOOR.z]}><Model shape={models.dancers} /></group>
          )}
        </group>
      ))}
      <group ref={middle}>
        <Model shape={models.plaza} />
        <mesh geometry={models.lights} material={glow} />
      </group>
      <group ref={rings}><Model shape={models.rings} /></group>
      <group ref={plane} scale={0.8}><Model shape={models.plane} /></group>
    </group>
  )
}

function Model({ shape }: { shape: BufferGeometry }) {
  return (
    <>
      <mesh geometry={shape} material={toon} castShadow receiveShadow />
      <mesh geometry={shape} material={thinLine} />
    </>
  )
}
