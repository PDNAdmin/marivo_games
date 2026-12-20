import { Environment, useTexture } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, lazy, useRef } from 'react'
import { EquirectangularReflectionMapping, SRGBColorSpace, type Group } from 'three'
import backdropUrl from '../assets/backdrop.webp'
import roomUrl from '../assets/room.hdr'
import { useGame } from '../store/game'
import { Board } from './Board'
import { CameraRig } from './CameraRig'
import { Dice } from './Dice'
import { Labels } from './Labels'
import { Lights } from './Lights'
import { Piece } from './Piece'
import { MAX_DPR, judge, useQuality } from './quality'
import { Table } from './Table'
import { Token } from './Token'
import { World } from './World'

const Effects = lazy(() => import('./Effects'))

/** The piece being chosen, on the stage in the middle of the world. */
function PickedPiece() {
  const ref = useRef<Group>(null)
  const picked = useGame((s) => s.picked)
  const showing = useGame((s) => s.screen === 'pick')
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.position.y = 0.7 + Math.abs(Math.sin(clock.elapsedTime * 2.4)) * 0.1
  })
  if (!showing) return null
  return (
    <group ref={ref} scale={1.5}>
      <Piece index={picked} />
    </group>
  )
}

/** A soft golden room around the table. */
function Room() {
  const map = useTexture(backdropUrl, (t) => {
    t.colorSpace = SRGBColorSpace
    t.mapping = EquirectangularReflectionMapping
  })
  return <primitive attach="background" object={map} />
}

/** Loading and the opening always drop frames, so only the match itself is judged. */
function FrameJudge() {
  useFrame((_, delta) => {
    if (useGame.getState().screen === 'play') judge(delta)
  })
  return null
}

export function Scene() {
  const players = useGame((s) => s.view?.players)
  const tier = useQuality((s) => s.tier)
  return (
    <Canvas className="scene" shadows="percentage" dpr={[1, MAX_DPR[tier]]} onCreated={({ gl }) => void (gl.toneMappingExposure = 1.1)} camera={{ fov: 42, position: [8, 14, 18], near: 0.5, far: 120 }}>
      <color attach="background" args={['#352665']} />
      <Lights />
      <FrameJudge />
      <CameraRig />
      <Suspense fallback={null}>
        <Environment files={roomUrl} environmentIntensity={0.42} environmentRotation={[0, 2.2, 0]} />
        <Room />
        <Table />
        <Board />
        <Labels />
        <World />
        {players?.map((p, seat) => <Token key={p.id} player={p} seat={seat} />)}
        <PickedPiece />
        <Dice />
      </Suspense>
      <Suspense fallback={null}>{tier >= 2 && <Effects />}</Suspense>
    </Canvas>
  )
}
