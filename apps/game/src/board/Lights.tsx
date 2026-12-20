import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Color, type DirectionalLight, type HemisphereLight } from 'three'
import { useGame } from '../store/game'
import { useQuality } from './quality'

/** Morning at the compound, noon at the ceremony, a party evening, and a sunset by the sea. */
const MOOD = [
  { sun: '#FFE6C9', sky: '#FFE3F0', strength: 3.3 },
  { sun: '#FFF9EA', sky: '#DDF2FF', strength: 3.2 },
  { sun: '#FFD48A', sky: '#D9CBFF', strength: 2.9 },
  { sun: '#FFC294', sky: '#FFD3B8', strength: 3.2 },
].map((m) => ({ sun: new Color(m.sun), sky: new Color(m.sky), strength: m.strength }))

export function Lights() {
  const sun = useRef<DirectionalLight>(null)
  const sky = useRef<HemisphereLight>(null)
  const shadowSize = useQuality((s) => (s.tier >= 2 ? 2048 : 1024))
  const shadows = useQuality((s) => s.tier > 0)

  useFrame((_, delta) => {
    const { view, screen } = useGame.getState()
    const player = screen === 'play' ? view?.players.find((p) => p.id === view.turn.playerId) : undefined
    // 11 spaces a side, corner included
    const mood = MOOD[Math.floor((player?.tileIndex ?? 0) / 11)]!
    const step = 1 - Math.exp(-1.6 * Math.min(delta, 0.1))
    sun.current!.color.lerp(mood.sun, step)
    sun.current!.intensity += (mood.strength - sun.current!.intensity) * step
    sky.current!.color.lerp(mood.sky, step)
  })

  return (
    <>
      <hemisphereLight ref={sky} args={['#FFE3F0', '#8A5A48', 0.35]} />
      <directionalLight
        key={shadowSize}
        ref={sun}
        position={[-9, 10, 4]}
        intensity={2.1}
        castShadow={shadows}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-radius={5}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
    </>
  )
}
