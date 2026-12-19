import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { useGame } from '../store/game'
import { Board } from './Board'
import { CameraRig } from './CameraRig'
import { Dice } from './Dice'
import { Token } from './Token'

export function Scene() {
  const players = useGame((s) => s.view?.players)
  return (
    <Canvas className="scene" shadows="percentage" dpr={[1, 2]} flat camera={{ fov: 42, position: [8, 14, 18] }}>
      <color attach="background" args={['#352665']} />
      <ambientLight intensity={1.7} />
      <directionalLight
        position={[-6, 14, 5]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.22} receiveShadow>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#453383" />
      </mesh>
      <fog attach="fog" args={['#352665', 24, 46]} />
      <CameraRig />
      <Suspense fallback={null}>
        <Board />
        {players?.map((p, seat) => <Token key={p.id} player={p} seat={seat} />)}
        <Dice />
      </Suspense>
    </Canvas>
  )
}
