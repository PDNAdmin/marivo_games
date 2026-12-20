import type { Vector3 } from 'three'
import data from '../data/world.json'

export interface District { id: string; name: string; line: string; live?: boolean; model?: string }
export const DISTRICTS = data.districts as District[]

/** Live values of the globe. Touch code writes them and the scene reads them each frame. */
export const planet = {
  yaw: 0, pitch: 0.02, spinX: 0, spinY: 0,
  zoom: 1, touched: 0, held: false,
  /** Where the globe is turning to. */
  goal: null as { yaw: number; pitch: number } | null,
  /** 0 = in orbit, 1 = falling into Wedding Town. */
  dive: 0, diving: false,
  anchors: new Map<string, Vector3>(),
  /** Screen position of each district, or null when it is behind the globe. */
  spots: new Map<string, { x: number; y: number } | null>(),
  /** A tap on the planet that was not on a place, waiting to be answered. */
  tap: null as { x: number; y: number } | null,
  /** What the last tap hit, for the words on screen. */
  hit: '' as '' | 'sea' | 'land' | 'sky' | 'balloon' | 'boat',
}

export function turnTo(id: string): void {
  const p = planet.anchors.get(id)
  if (!p) return
  const yaw = -Math.atan2(p.x, p.z)
  planet.goal = { yaw: planet.yaw + Math.atan2(Math.sin(yaw - planet.yaw), Math.cos(yaw - planet.yaw)), pitch: Math.atan2(p.y, Math.hypot(p.x, p.z)) }
  planet.touched = performance.now()
}

/** The district nearest to a tap, if any. Generous, because thumbs are large. */
export function districtAt(x: number, y: number): string | null {
  let best: string | null = null
  let near = 64
  for (const [id, s] of planet.spots) {
    if (!s) continue
    const d = Math.hypot(s.x - x, s.y - y)
    if (d < near) { near = d; best = id }
  }
  return best
}
