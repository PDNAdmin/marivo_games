import type { KnotKey } from '@marivo/shared'
import { KEY_ART } from './names'

export function KeyArt({ name }: { name: KnotKey }) {
  const src = KEY_ART[name]
  if (src) return <img src={src} alt="" />
  return (
    <svg viewBox="0 0 100 90" aria-hidden="true">
      <path fill="#D63E43" d="M50 84C50 84 6 56 6 28 6 14 17 5 29 5c9 0 17 5 21 13C54 10 62 5 71 5c12 0 23 9 23 23 0 28-44 56-44 56Z" />
    </svg>
  )
}
