import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Color, type DirectionalLight, type HemisphereLight } from 'three'
import { useGame } from '../store/game'
import { useQuality } from './quality'

/** One golden evening, a little different on each side of the board. */
const MOOD = [
  { sun: '#FFD09A', sky: '#F3C4E6', strength: 3.1 },
  { sun: '#FFE0B4', sky: '#BFD4FF', strength: 3.1 },
  { sun: '#FFBE74', sky: '#BBA6FF', strength: 3 },
  { sun: '#FFAF7C', sky: '#FFB59E', strength: 3.1 },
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
      {/* The arch and the lanterns light the middle */}
      <pointLight position={[0, 2.6, 1.3]} intensity={16} distance={9} decay={1.7} color="#FFB458" />
      <directionalLight position={[8, 5, -9]} intensity={1.1} color="#A78BFF" />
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
