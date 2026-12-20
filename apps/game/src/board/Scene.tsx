import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import { useGame } from '../store/game'
import { Board } from './Board'
import { CameraRig } from './CameraRig'
import { Dice } from './Dice'
import { Figurine } from './Figurine'
import { Lights } from './Lights'
import { Table } from './Table'
import { Token } from './Token'
import { World } from './World'
import { PIECES } from '../ui/names'

/** The piece being chosen, on the stage in the middle of the world. */
function PickedPiece() {
  const ref = useRef<Group>(null)
  const { color, skin, look } = PIECES[useGame((s) => s.picked)] ?? PIECES[0]!
  const showing = useGame((s) => s.screen === 'pick')
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.6
    ref.current.position.y = 0.7 + Math.abs(Math.sin(clock.elapsedTime * 2.4)) * 0.1
  })
  if (!showing) return null
  return (
    <group ref={ref} scale={1.5}>
      <Figurine color={color} skin={skin} look={look} />
    </group>
  )
}

export function Scene() {
  const players = useGame((s) => s.view?.players)
  return (
    <Canvas className="scene" shadows="percentage" dpr={[1, 1.5]} flat camera={{ fov: 42, position: [8, 14, 18] }}>
      <color attach="background" args={['#352665']} />
      <Lights />
      <fog attach="fog" args={['#352665', 28, 52]} />
      <CameraRig />
      <Suspense fallback={null}>
        <Table />
        <Board />
        <World />
        {players?.map((p, seat) => <Token key={p.id} player={p} seat={seat} />)}
        <PickedPiece />
        <Dice />
      </Suspense>
    </Canvas>
  )
}
