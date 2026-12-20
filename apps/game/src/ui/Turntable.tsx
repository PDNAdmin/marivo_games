import { Environment } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import roomUrl from '../assets/room.hdr'
import { CALM } from '../app/flags'
import { useFigurine } from '../board/figurines'
import { PIECES } from './names'

/** World height seen by the camera. The places below match the .stand rules in styles.css. */
const VIEW = 2.02
const DISTANCE = 9

function Stand({ index, at }: { index: number; at: number }) {
  const ref = useRef<Group>(null)
  const turn = useRef(0)
  const model = useFigurine(index)
  const { width, height } = useThree((s) => s.size)
  const wide = width >= 900
  const shown = Math.abs(at) < 2 || (wide && Math.abs(at) === 2)
  const px = at === 0 ? 0 : Math.abs(at) === 1 ? MathUtils.clamp(innerWidth * 0.3, 105, 260) : wide ? 470 : 0
  const x = (Math.sign(at) * px * VIEW) / height
  const size = at === 0 ? 1 : Math.abs(at) === 1 ? 0.62 : shown ? 0.48 : 0.2
  useFrame((_, delta) => {
    const g = ref.current!
    const k = 1 - Math.exp(-8 * Math.min(delta, 0.1))
    g.position.x += (x - g.position.x) * k
    g.position.z += ((at === 0 ? 0 : -0.8) - g.position.z) * k
    g.scale.setScalar(g.scale.x + (size - g.scale.x) * k)
    g.visible = shown || g.scale.x > 0.25
    // The one in front turns on its stand, slowly while it faces us. The others look in at it.
    if (at === 0 && !CALM) {
      turn.current += Math.min(delta, 0.1) * 0.75
      const want = turn.current - Math.sin(turn.current) * 0.9
      g.rotation.y += (want - g.rotation.y) * k
    } else {
      turn.current = 0
      
const off = MathUtils.euclideanModulo(-Math.sign(at) * 0.35 - g.rotation.y + Math.PI, Math.PI * 2) - Math.PI
      g.rotation.y += off * k
    }
  })
  // The same figurine upside down under the floor reads as a polished stage, for the price of one more drawing.
  const mirror = useMemo(() => model.clone(), [model])
  return (
    <group ref={ref} scale={0.2} visible={false}>
      <primitive object={model} />
      {at === 0 && <primitive object={mirror} scale-y={-1} />}
    </group>
  )
}

function Live({ onLive }: { onLive: () => void }) {
  useEffect(onLive, [onLive])
  return null
}

/** The real figurines over the showroom. The pictures stay underneath until these are ready. */
export function Turntable({ piece, place, onLive }: { piece: number; place: (index: number) => number; onLive: () => void }) {
  return (
    <Canvas className="turntable" dpr={[1, 1.5]} camera={{ fov: MathUtils.radToDeg(2 * Math.atan(VIEW / 2 / DISTANCE)), position: [0, 1.25, DISTANCE] }}
      onCreated={({ camera, gl }) => { camera.lookAt(0, 0.93, 0); gl.toneMappingExposure = 1.15 }}>
      <hemisphereLight args={['#ffe9d6', '#3a2a70', 0.7]} />
      <directionalLight position={[-2.5, 4, 5]} intensity={2.4} color="#fff0d8" />
      <directionalLight position={[3, 3, -4]} intensity={2.2} color={PIECES[piece]!.color} />
      <Suspense fallback={null}>
        <Environment files={roomUrl} environmentIntensity={0.5} />
        {/* The polished floor, over the reflection */}
        <mesh rotation-x={-Math.PI / 2} position-y={-0.002} renderOrder={2}>
          <circleGeometry args={[6, 48]} />
          <meshBasicMaterial color="#1c1040" transparent opacity={0.8} depthWrite={false} toneMapped={false} />
        </mesh>
        {PIECES.map((p, i) => <Stand key={p.name} index={i} at={place(i)} />)}
        <Live onLive={onLive} />
      </Suspense>
    </Canvas>
  )
}
