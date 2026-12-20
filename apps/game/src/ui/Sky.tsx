import { useEffect, useRef } from 'react'
import { CALM } from '../app/flags'

const COLORS = ['#FFD058', '#FFF0B8', '#FF7FBF', '#7FD6FF', '#A9F07A', '#FFA45C']
const PETALS = ['#FFC2DC', '#FF9AC4', '#FFE3C2', '#FFFFFF']
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]!

/** Fireworks and falling petals over the winner. One small canvas, drawn only while it is on screen. */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const c = canvas.getContext('2d')
    if (!c || CALM) return
    const w = (canvas.width = Math.min(innerWidth, 900))
    const h = (canvas.height = Math.round((w * innerHeight) / innerWidth))
    const u = Math.min(w, h) / 400
    const sparks: { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string }[] = []
    const petals = Array.from({ length: 34 }, () => ({ x: Math.random() * w, y: -Math.random() * h, s: (3 + Math.random() * 5) * u, v: (26 + Math.random() * 34) * u, a: Math.random() * 7, color: pick(PETALS) }))
    let next = 0.3
    let last = performance.now()
    let id = 0
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      c.clearRect(0, 0, w, h)
      next -= dt
      if (next <= 0) {
        next = 0.45 + Math.random() * 0.7
        const x = w * (0.12 + Math.random() * 0.76)
        const y = h * (0.06 + Math.random() * 0.26)
        const color = pick(COLORS)
        const n = 46
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2
          const v = (i % 2 ? 130 : 84) * u * (0.9 + Math.random() * 0.2)
          const max = 1 + Math.random() * 0.5
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: max, max, color: i % 2 ? color : '#FFF0B8' })
        }
      }
      c.globalCompositeOperation = 'lighter'
      c.lineCap = 'round'
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]!
        s.life -= dt
        if (s.life <= 0) { sparks.splice(i, 1); continue }
        const drag = Math.exp(-1.7 * dt)
        s.vx *= drag
        s.vy = s.vy * drag + 46 * u * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        c.globalAlpha = Math.min(1, (s.life / s.max) * 1.6)
        c.strokeStyle = s.color
        c.lineWidth = 2.4 * u * (s.life / s.max)
        c.beginPath()
        c.moveTo(s.x, s.y)
        c.lineTo(s.x - s.vx * 0.09, s.y - s.vy * 0.09)
        c.stroke()
      }
      c.globalCompositeOperation = 'source-over'
      c.globalAlpha = 0.95
      for (const p of petals) {
        p.y += p.v * dt
        p.a += dt * 1.6
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w }
        c.fillStyle = p.color
        c.beginPath()
        c.ellipse(p.x + Math.sin(p.a) * 16 * u, p.y, p.s, p.s * (0.35 + 0.3 * Math.abs(Math.sin(p.a))), p.a, 0, 7)
        c.fill()
      }
      c.globalAlpha = 1
      id = requestAnimationFrame(draw)
    }
    id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  }, [])
  return <canvas ref={ref} className="sky" aria-hidden="true" />
}
