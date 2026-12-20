import type { Part } from './toy'

export function Parts({ parts, shadows = true }: { parts: Part[]; shadows?: boolean }) {
  return parts.map((p, i) => <mesh key={i} geometry={p.geometry} material={p.material} castShadow={shadows} receiveShadow={shadows} />)
}
