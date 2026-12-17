import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { DEFAULT_CONFIG } from '@marivo/engine'
import { formatNaira } from '@marivo/shared'
import logoUrl from '../../../../img/marivo-logo-white.svg'
import { useSettings } from '../store/settings'
import { PlaceholderScene } from '../world/PlaceholderScene'

export function App() {
  const { spinning, toggleSpin } = useSettings()

  return (
    <>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 6, 7.5], fov: 45 }}>
        <Suspense fallback={null}>
          <PlaceholderScene />
        </Suspense>
      </Canvas>
      <div className="hud">
        <img src={logoUrl} alt="MARIVO" />
        <p>Scaffold ready. Everyone starts with {formatNaira(DEFAULT_CONFIG.startingCash)}.</p>
        <button type="button" onClick={toggleSpin}>{spinning ? 'Stop spinning' : 'Spin the board'}</button>
      </div>
    </>
  )
}
