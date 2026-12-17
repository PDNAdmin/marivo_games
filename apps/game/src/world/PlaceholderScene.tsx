import { OrbitControls, useTexture } from '@react-three/drei'
import { SRGBColorSpace } from 'three'
import boardUrl from '../../../../img/board.webp'
import { useSettings } from '../store/settings'

/** Scaffold check only: the printed board on a table. Replaced by the real board in M2. */
export function PlaceholderScene() {
  const spinning = useSettings((s) => s.spinning)
  const board = useTexture(boardUrl, (t) => {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
  })

  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 3]} intensity={2} />
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[6, 0.1, 6]} />
        <meshStandardMaterial color="#000012" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial map={board} />
      </mesh>
      <OrbitControls autoRotate={spinning} autoRotateSpeed={0.8} maxPolarAngle={1.4} minDistance={4} maxDistance={14} />
    </>
  )
}
