import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Points, PointsMaterial } from 'three'

const COUNT = 90
const COLORS = ['#FFB35C', '#FFD08A', '#FF8A5C', '#F58BB4', '#FFC46B'].map((c) => new Color(c))

function dot(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 62)
  g.addColorStop(0, 'rgb(255 255 255 / .5)')
  g.addColorStop(0.78, 'rgb(255 255 255 / .42)')
  g.addColorStop(0.9, 'rgb(255 255 255 / .6)')
  g.addColorStop(1, 'rgb(255 255 255 / 0)')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return new CanvasTexture(canvas)
}

/** Party lights far behind the table, out of focus, as a camera sees them. */
export function Glow() {
  const lights = useMemo(() => {
    const g = new BufferGeometry()
    const at = new Float32Array(COUNT * 3)
    const color = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      const a = i * 2.39996
      const r = 19 + ((i * 0.618) % 1) * 10
      at.set([Math.sin(a) * r, -1 + ((i * 0.377) % 1) ** 1.3 * 15, Math.cos(a) * r], i * 3)
      COLORS[i % COLORS.length]!.toArray(color, i * 3)
    }
    g.setAttribute('position', new BufferAttribute(at, 3))
    g.setAttribute('color', new BufferAttribute(color.slice(), 3))
    const points = new Points(g, new PointsMaterial({
      map: dot(), size: 1.7, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.6,
    }))
    points.renderOrder = -1
    return { points, color }
  }, [])
  useFrame(({ clock }) => {
    const c = lights.points.geometry.getAttribute('color') as BufferAttribute
    for (let i = 0; i < COUNT; i++) {
      const k = 0.55 + 0.45 * Math.sin(clock.elapsedTime * (0.5 + (i % 5) * 0.14) + i * 1.9)
      c.setXYZ(i, lights.color[i * 3]! * k, lights.color[i * 3 + 1]! * k, lights.color[i * 3 + 2]! * k)
    }
    c.needsUpdate = true
  })
  return <primitive object={lights.points} />
}
